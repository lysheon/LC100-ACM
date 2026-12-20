import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const dist = join(root, 'frontend', 'dist');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

export async function serveAsset(req, res, path) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  if (path === '/') path = '/index.html';
  if (path !== '/index.html' && !/^\/(?:assets|vendor)\//.test(path)) return res.writeHead(404).end();
  if (path.includes('\\') || path.includes(':') || path.split('/').some(part => part.startsWith('.')))
    return res.writeHead(403).end();
  const file = join(path.startsWith('/vendor/') ? root : dist, path);
  const info = await stat(file);
  if (!info.isFile()) return res.writeHead(404).end();
  const etag = 'W/"' + info.size + '-' + info.mtimeMs + '"';
  res.setHeader(
    'Cache-Control',
    path.startsWith('/vendor/') ? 'public, max-age=604800, immutable' : 'no-cache',
  );
  res.setHeader('ETag', etag);
  if (req.headers['if-none-match'] === etag) return res.writeHead(304).end();
  res.writeHead(200, {
    'Content-Type': mime[extname(file)] || 'application/octet-stream',
    'Content-Length': info.size,
  });
  if (req.method === 'HEAD') return res.end();
  await pipeline(createReadStream(file), res);
}
