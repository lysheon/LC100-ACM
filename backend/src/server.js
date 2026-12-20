import http from 'node:http';
import { useProjectToolchains } from '../../judge/runners/local.js';
import { hosted, HttpError, json } from './middleware/http.js';
import { getAccounts } from './services/accounts.js';
import { judgeStatus } from './services/judge-queue.js';
import { handleJudge } from './routes/judge.js';
import { serveAsset } from './routes/assets.js';

const dev = process.argv.includes('--dev');
const explicitPort = process.argv.slice(2).find(v => v !== '--dev');
const port = Number(explicitPort ?? 8940);
const bindHost = process.env.LC100_BIND_HOST || '127.0.0.1';
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('端口无效');
if (!hosted) useProjectToolchains();

let vite;
const server = http.createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path === '/api/health' && req.method === 'GET') {
      return json(res, 200, { ok: true, ...judgeStatus() });
    }
    if (path.startsWith('/api/account/')) {
      return await (await getAccounts()).handle(req, res, path.slice('/api/account/'.length));
    }
    if (path === '/api/judge') return await handleJudge(req, res);

    if (vite && !path.startsWith('/vendor/')) {
      return vite.middlewares(req, res, () => res.writeHead(404).end());
    }
    await serveAsset(req, res, path);
  } catch (error) {
    if (!res.headersSent && error instanceof HttpError) json(res, error.status, { error: error.message });
    else if (!res.headersSent) res.writeHead(404).end('404 Not Found');
  }
});

if (dev) {
  if (hosted || bindHost !== '127.0.0.1') throw new Error('开发服务仅允许绑定本机');
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true, hmr: { server } } });
}
let listenPort = port;
server.on('error', error => {
  if (error.code === 'EADDRINUSE' && !explicitPort && listenPort < 8960) {
    server.listen(++listenPort, bindHost);
  } else {
    console.error(error.message);
    process.exitCode = 1;
  }
});
server.on('listening', () =>
  console.log(`LeetCode Hot100  http://${bindHost}:${server.address().port}  (Ctrl+C 停止)`),
);
server.listen(listenPort, bindHost);
