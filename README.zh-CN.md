# Claude with ChatGPT

[English](README.md) · **简体中文**

> ChatGPT 负责规划与审查，Claude Code 负责编码和测试。

> [!NOTE]
> 这是早期公开预览版。你需要能添加自定义只读 MCP 连接器的 ChatGPT 账号或工作区，以及带浏览器访问能力的 Claude Code 会话。请先确认工作区权限。[ChatGPT 连接器要求](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)

## 这是什么

用 ChatGPT 对话规划代码修改，并独立检查结果。Claude Code 在本地编辑文件、
运行命令和测试。ChatGPT 通过受 OAuth 保护的只读连接按需读取指定 Git 工作区的
文件、差异和执行记录。

## 一段话安装

在要连接的项目中打开可访问浏览器的 Claude Code，把以下内容发给它：

```text
请为当前 Git 项目安装并配置 Claude with ChatGPT。

1. 确认项目的 Git 根目录，检查 Git、Node.js 22.13+、Corepack、
   cloudflared 和 Claude 浏览器是否可用。
2. 把 https://github.com/Beirutii/claude-with-chatgpt 克隆到独立工具目录。
   在该目录运行 corepack pnpm install --frozen-lockfile 和 corepack pnpm build。
3. 运行 node <安装目录>/bin/c2c.js claude bootstrap -w <项目根目录> --json。
   在 ChatGPT 中用返回的连接器名称、连接地址和配对码完成连接。
   遇到登录、验证码、两步验证或必需的授权时，请让我操作。
4. 打开普通 ChatGPT 对话，按安装目录中 docs/protocol.md 的 Boot Prompt
   初始化。让 ChatGPT 使用指定连接器调用 workspace_info，再读取一个
   小型非敏感文件，确认连接的是当前项目。
5. 验证成功后，用 c2c session set 保存对话。使用同一项目根目录，
   并设置 --mode long-chat、--url 和 --connector-name。
6. 告诉我哪些步骤已验证，以及还有哪些步骤没有验证。
```

## 手动安装

```bash
git clone https://github.com/Beirutii/claude-with-chatgpt.git
cd claude-with-chatgpt
corepack pnpm install --frozen-lockfile
corepack pnpm build
node bin/c2c.js claude launch -w /absolute/path/to/your-project
```

如果你习惯自行启动 Claude，可先运行 `node bin/c2c.js claude install -w <项目根目录>`，
然后重新打开项目。首次提交编码任务时，Claude 会开始配置并验证连接。
如需对多个项目启用，可选择安装全局钩子。具体命令见 [英文文档](README.md)。

## 工作流程

1. ChatGPT 查阅相关文件并提出实现和测试方案。
2. Claude Code 在本地实现、运行测试并记录结果。
3. ChatGPT 读取真实差异和执行记录，再给出审查结论。
4. 对话达到长度上限时，C2C 新开对话，验证工作区后继续未完成的规划或审查。
   各 Claude 会话有独立的任务记录。
5. 每次发送前检查 Latest 模型和该模型当前可用的最高思考强度。

ChatGPT 读到的代码会发送给 ChatGPT 服务。请选择单个项目根目录，并通过
[`.c2cignore`](examples/c2cignore.example) 排除额外的敏感文件。

[架构](docs/architecture.md) · [消息协议](docs/protocol.md) · [安全模型](docs/security.md) · [故障排查](docs/troubleshooting.md)

## 致谢与许可

本项目基于 XiaoDuoYa 及其贡献者开发的 Codex with ChatGPT，继承了其只读桥接、
OAuth 配对及规划与审查协议。Claude Code 集成源自
[上游 PR #431](https://github.com/XiaoDuoYa/codex-with-chatgpt/pull/431)。
[原项目](https://github.com/XiaoDuoYa/codex-with-chatgpt)

由 [Beiruti](https://github.com/Beirutii) 维护的非官方社区项目。遵循
[MIT 许可证](LICENSE)，保留上游版权与许可声明。
