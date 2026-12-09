import https from "node:https";
import { Resolver } from "node:dns/promises";
import { SERVICE_NAME } from "../version.js";

export async function probeWorkspaceTunnel(publicUrl: string, workspaceId: string): Promise<boolean> {
  try {
    const response = await fetchTunnelHealth(new URL("/health", publicUrl), {
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return false;
    const health = await response.json();
    return health?.service === SERVICE_NAME && health.workspaceId === workspaceId && health.status === "ok";
  } catch {
    return false;
  }
}

/** Keep the system resolver by default; recover failed Quick Tunnel DNS lookups
 * through Cloudflare DNS without changing machine-wide settings or TLS checks. */
export async function fetchTunnelHealth(input: string | URL, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (error) {
    const code = (error as { cause?: { code?: string } }).cause?.code;
    const url = new URL(input);
    if (!['ENOTFOUND', 'EAI_AGAIN'].includes(code ?? '') ||
        url.protocol !== 'https:' || !/^[a-z0-9-]+\.trycloudflare\.com$/.test(url.hostname) ||
        url.pathname !== '/health' || url.search || url.username || url.password || url.port) throw error;
    const resolver = new Resolver({ timeout: 2000, tries: 1 });
    resolver.setServers(['1.1.1.1', '1.0.0.1']);
    const addresses = await resolver.resolve4(url.hostname);
    if (!addresses.length) throw error;
    return await new Promise<Response>((resolve, reject) => {
      const req = https.get(url, {
        family: 4,
        agent: false,
        signal: init?.signal ?? undefined,
        lookup: (_host, _options, callback) => callback(null, addresses[0], 4),
      }, (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on('data', (chunk: Buffer) => {
          size += chunk.length;
          if (size > 65536) { req.destroy(new Error('Health response too large')); return; }
          chunks.push(chunk);
        });
        res.on('error', reject);
        res.on('end', () => resolve(new Response(Buffer.concat(chunks), { status: res.statusCode ?? 502 })));
      });
      req.setTimeout(5000, () => req.destroy(new Error('Health request timed out')));
      req.on('error', reject);
    });
  }
}
