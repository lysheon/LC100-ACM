import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { judgeLocally, maxBodyBytes, useProjectToolchains, validSubmission } from './local-judge.js';

import { accountHandler } from './accounts.js';
import { hosted, HttpError, isSiteRequest, json, readJsonBody } from './http.js';
import { judgeInSandbox } from './sandbox-client.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.argv[2] ?? 8940);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('端口无效');
if (!hosted) useProjectToolchains();

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.wasm': 'application/wasm', '.woff2': 'font/woff2',
};

let activeJobs = 0;
let accounts;
function getAccounts() {
  try { return accounts ??= accountHandler(); }
  catch { throw new HttpError(503, '账号数据库暂时不可用'); }
}

async function handleJudge(req, res) {
  if (!isSiteRequest(req)) return json(res, 403, { error: '判题请求来源无效' });
  if (req.method === 'GET') return json(res, 200, { mode: hosted ? 'sandbox' : 'local' });
  if (req.method !== 'POST') return res.writeHead(405, { Allow: 'GET, POST' }).end();
  if (hosted && !getAccounts().currentUser(req)) return json(res, 401, { error: '请先登录，再使用服务器编译判题' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return json(res, 415, { error: '需要 JSON 请求' });
  if (activeJobs >= (hosted ? 1 : 2)) return json(res, 429, { error: '判题服务忙，请稍后重试' });
  const controller = new AbortController();
  res.once('close', () => controller.abort());
  const timer = setTimeout(() => controller.abort(new Error('整次判题超时')), 120000);
  activeJobs++;
  try {
    const job = await readJsonBody(req, maxBodyBytes);
    if (!validSubmission(job)) return json(res, 400, { error: '判题语言、源码或用例无效，最多支持 64 组输入' });
    const result = hosted ? await judgeInSandbox(job, controller.signal) : await judgeLocally(job, controller.signal);
    json(res, 200, result);
  } catch (error) {
    if (!res.destroyed) json(res, error.status || 500, { error: controller.signal.aborted ? '整次判题已中止或超时' : error.message });
  } finally {
    clearTimeout(timer);
    activeJobs--;
  }
}

const server = http.createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path.startsWith('/api/account/')) {
      return await getAccounts().handle(req, res, path.slice('/api/account/'.length));
    }
    if (path === '/api/judge') return await handleJudge(req, res);
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    if (path === '/') path = '/index.html';
    if (path !== '/index.html' && !/^\/(?:css|js|knowledge|problems|vendor)\//.test(path)) return res.writeHead(404).end();
    if (path.includes('\\') || path.includes(':') || path.split('/').some(part => part.startsWith('.'))) return res.writeHead(403).end();
    const file = join(root, path);
    const info = await stat(file);
    if (!info.isFile()) return res.writeHead(404).end();
    const etag = 'W/"' + info.size + '-' + info.mtimeMs + '"';
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('ETag', etag);
    if (req.headers['if-none-match'] === etag) return res.writeHead(304).end();
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Content-Length': info.size });
    if (req.method === 'HEAD') return res.end();
    await pipeline(createReadStream(file), res);
  } catch (error) {
    if (!res.headersSent && error instanceof HttpError) json(res, error.status, { error: error.message });
    else if (!res.headersSent) res.writeHead(404).end('404 Not Found');
  }
});

let listenPort = port;
server.on('error', error => {
  if (error.code === 'EADDRINUSE' && !process.argv[2] && listenPort < 8960) {
    server.listen(++listenPort, '127.0.0.1');
  } else {
    console.error(error.message);
    process.exitCode = 1;
  }
});
server.on('listening', () => console.log('LC100 ACM  http://127.0.0.1:' + server.address().port + '  (Ctrl+C 停止)'));
server.listen(listenPort, '127.0.0.1');
