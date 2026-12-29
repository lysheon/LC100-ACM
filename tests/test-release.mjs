// 使用和 systemd、沙箱配置相同的入口，验证构建后的应用可以独立启动。
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = await mkdtemp(join(tmpdir(), 'lc100-release-'));
const web = spawn(process.execPath, ['tools/serve.js', '0'], {
  env: { ...process.env, LC100_DATA_DIR: dir },
  stdio: ['ignore', 'pipe', 'inherit'],
  windowsHide: true,
});
const closed = once(web, 'exit');
try {
  const [banner] = await Promise.race([once(web.stdout, 'data'), closed]);
  const base = String(banner).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base, '兼容入口启动失败');
  const get = path => fetch(base + path, { signal: AbortSignal.timeout(10000) });
  assert.equal((await (await get('/api/health')).json()).ok, true);
  assert.equal((await (await get('/api/account/session')).json()).user, null);
  const rootRes = await get('/');
  assert.equal(rootRes.headers.get('cache-control'), 'no-cache');
  assert.equal(rootRes.headers.get('x-content-type-options'), 'nosniff');
  const html = await rootRes.text();
  const assets = Array.from(html.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g), m => m[1]);
  assert.ok(assets.some(path => path.endsWith('.js')) && assets.some(path => path.endsWith('.css')));
  for (const path of assets) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get('cache-control') || '', /immutable/);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  }
  for (const path of [
    '/backend/src/server.js',
    '/shared/languages.ts',
    '/package.json',
    '/problems/generated/index.js',
  ]) {
    assert.equal((await get(path)).status, 404, path);
  }
  const sandbox = spawnSync(process.execPath, ['tools/sandbox-entry.js'], {
    input: JSON.stringify({
      lang: 'typescript',
      source:
        "import {readFileSync} from 'node:fs'; const s: string = readFileSync(0,'utf8'); console.log(s.trim())",
      nodeStdio: true,
      inputs: ['42\n'],
    }),
    encoding: 'utf8',
    windowsHide: true,
    timeout: 30000,
  });
  assert.equal(sandbox.status, 0, sandbox.error?.message || sandbox.stderr);
  const result = JSON.parse(sandbox.stdout);
  assert.equal(result.runs?.[0]?.stdout?.trim(), '42', sandbox.stdout);
  console.log('发布入口、静态资源、临时账号库和 TypeScript 标准输入通过');
} finally {
  web.kill();
  await closed;
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
}
