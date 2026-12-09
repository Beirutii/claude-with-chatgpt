import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchTunnelHealth, probeWorkspaceTunnel } from '../src/tunnel/health.js';

afterEach(() => vi.unstubAllGlobals());

describe('workspace tunnel health', () => {
  it.each([
    [{ service: 'c2c-bridge', workspaceId: 'current', status: 'ok' }, true],
    [{ service: 'c2c-bridge', workspaceId: 'other', status: 'ok' }, false],
    [{ service: 'another-service', workspaceId: 'current', status: 'ok' }, false],
    [{ status: 'ok' }, false],
  ])('checks the workspace and service identity: %j', async (body, healthy) => {
    const fetch = vi.fn().mockResolvedValue(Response.json(body));
    vi.stubGlobal('fetch', fetch);
    expect(await probeWorkspaceTunnel('https://workspace.example.com', 'current')).toBe(healthy);
    expect(fetch).toHaveBeenCalledWith(new URL('https://workspace.example.com/health'),
      expect.objectContaining({ redirect: 'error' }));
  });
});
describe('public health DNS fallback boundary', () => {
  it('keeps successful normal responses', async () => {
    const response = new Response('{"status":"ok"}');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    expect(await fetchTunnelHealth('https://example.trycloudflare.com/health')).toBe(response);
  });
  it.each([
    'https://example.com/health',
    'https://example.trycloudflare.com/mcp',
    'http://example.trycloudflare.com/health',
    'https://example.trycloudflare.com/health?token=private',
  ])('never changes resolution for non-health targets: %s', async (url) => {
    const error = new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));
    await expect(fetchTunnelHealth(url)).rejects.toBe(error);
  });
  it('does not work around certificate errors', async () => {
    const error = new TypeError('fetch failed', { cause: { code: 'CERT_HAS_EXPIRED' } });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));
    await expect(fetchTunnelHealth('https://example.trycloudflare.com/health')).rejects.toBe(error);
  });
});
