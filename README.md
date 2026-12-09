# Claude with ChatGPT

> ChatGPT plans and reviews. Claude Code builds and tests.
>
> ChatGPT 负责规划与审查，Claude Code 负责编码和测试。

[English](README.md) · [简体中文](README.zh-CN.md)

> [!NOTE]
> This is an early public preview. You need a ChatGPT account or workspace that can add a custom read-only MCP connector and a Claude Code session with browser access. Check your account’s connector permissions before setup. [ChatGPT connector requirements](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)

## What it is · 这是什么

Use a ChatGPT conversation to plan an implementation and independently inspect
the result. Claude Code edits the project, runs commands, and tests the changes.
ChatGPT reads files and diffs on demand through an OAuth-protected, **read-only**
connection to the selected Git workspace.

ChatGPT 通过受 OAuth 保护的**只读**连接按需查看指定 Git 工作区的文件和差异，
并负责规划与独立审查。Claude Code 负责修改代码、运行命令和测试。

## One-paste setup · 一段话安装

Open Claude Code with browser access in the project you want to connect and paste
this prompt. For the Chinese version, see [简体中文](README.zh-CN.md).

```text
Set up Claude with ChatGPT for this Git project.

1. Identify the canonical Git root of this project. Check for Git, Node.js
   22.13+, Corepack, cloudflared, and a supported Claude browser.
2. Clone https://github.com/Beirutii/claude-with-chatgpt into a separate tools
   directory. In that checkout, run corepack pnpm install --frozen-lockfile
   and corepack pnpm build.
3. Use node <checkout>/bin/c2c.js claude bootstrap -w <project-root> --json.
   Use the returned connector name, connection URL, and pairing code to
   connect ChatGPT in the browser. Ask me to handle any login, CAPTCHA,
   two-factor authentication, or consent the browser requires.
4. Open a normal ChatGPT chat. Follow the boot prompt in docs/protocol.md
   from the checkout. Ask ChatGPT to call workspace_info through the exact
   connector and read a small, non-sensitive file from this project.
5. Save the chat only after ChatGPT confirms the expected workspace and reads
   the file. Use c2c session set for the same project with --mode long-chat,
   --url <chat-url>, and --connector-name <connector-name>.
6. Tell me which checks succeeded and identify anything that remains unverified.
```

## Install → Connect → Use

**Requirements.** Git, Node.js 22.13+ with Corepack, `cloudflared`, and Claude
Code with a supported browser. The default browser preference is Claude
Desktop’s built-in Browser. From the CLI, `claude launch` enables Claude Code’s
Chrome integration.

From the directory where you keep developer tools:

```bash
git clone https://github.com/Beirutii/claude-with-chatgpt.git
cd claude-with-chatgpt
corepack pnpm install --frozen-lockfile
corepack pnpm build
node bin/c2c.js claude launch -w /absolute/path/to/your-project
```

For a Claude session you launch separately, run
`node bin/c2c.js claude install -w /absolute/path/to/your-project` and reopen the project in Claude.
The adapter installs project-local Claude hooks and a skill. On your first
coding request, Claude prepares the connection, then verifies that ChatGPT can
read the selected workspace before it saves the chat.

`c2c claude install-global` is available if you want the workflow to start
automatically across projects. Where examples use `c2c`, run the checkout’s
`node bin/c2c.js` or the equivalent `c2c` binary on your PATH.

## How it works · 工作原理

```text
        ┌─────────────────────────┐
        │         ChatGPT         │
        │     Plans and reviews   │
        └──────────┬──────────▲───┘
                   │          │
         Read-only │          │ INIT / EXECUTED / HANDOFF
               MCP │          │ in the saved ChatGPT chat
                   ▼          │
        ┌──────────────────┐  │  ┌──────────────────────┐
        │    C2C bridge    │  └──│     Claude Code      │
        │ OAuth and pairing│     │ Implements and tests │
        └──────────┬───────┘     └──────────┬───────────┘
                   │ read                   │ edit and test
                   ▼                        ▼
        ┌───────────────────────────────────────────────┐
        │               Local Git workspace             │
        └───────────────────────────────────────────────┘
```

- **Plan.** ChatGPT inspects relevant workspace files and proposes changes and tests.
- **Build.** Claude Code implements the plan and records execution results.
- **Review.** ChatGPT inspects the actual diff and recorded results before replying.
- **Resume.** Claude sessions keep separate task checkpoints. When ChatGPT reports a conversation limit, C2C opens a replacement chat, verifies the workspace, and hands off the pending plan or review.
- **Model and thinking.** Before sending, the adapter asks the agent to select Latest and verify its highest available Thinking setting. Picker options depend on the ChatGPT account and workspace.

## Workspace access · 工作区访问

The connector can read files, search the project, inspect Git changes, and view
recorded execution results. Code that ChatGPT reads is shared with the ChatGPT
service. Choose one repository root and add project-specific exclusions in
[`.c2cignore`](examples/c2cignore.example). The bridge requires OAuth, scopes
tokens to one workspace, and exposes read-only tools. Claude Code uses its local
permissions for writing files and running commands. [Security model](docs/security.md)

The default connection uses a temporary Cloudflare address. If a reconnect is
needed, use `c2c doctor -w <project>` for the existing workspace.
[Architecture](docs/architecture.md) · [Protocol](docs/protocol.md) · [Troubleshooting](docs/troubleshooting.md)

## For developers · 开发

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm build
corepack pnpm test
corepack pnpm audit --prod
```

`src/adapters/claude-code.ts` defines the Claude skill, hooks, and task
checkpoints. The inherited bridge, OAuth server, and workspace tools are under
`src/bridge/`, `src/auth/`, and `src/mcp/`.

## Credits and license · 致谢与许可

Claude with ChatGPT is based on **Codex with ChatGPT**, created by XiaoDuoYa and
its contributors. This independent project builds on their read-only workspace
bridge, OAuth pairing, and planning and review protocol. The Claude Code
integration began in [upstream PR #431](https://github.com/XiaoDuoYa/codex-with-chatgpt/pull/431).
[Original project](https://github.com/XiaoDuoYa/codex-with-chatgpt)

An unofficial community project maintained by [Beiruti](https://github.com/Beirutii).
Distributed under the [MIT License](LICENSE) with the upstream copyright and
permission notice.
