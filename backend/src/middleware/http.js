export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

const publicSites = (process.env.LC100_PUBLIC_ORIGINS || '')
  .split(',')
  .filter(Boolean)
  .map(value => {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.origin !== value)
      throw new Error('LC100_PUBLIC_ORIGINS 需要完整的 HTTPS 来源');
    return url;
  });
export const hosted = publicSites.length > 0;

export function isSiteRequest(req) {
  const host = req.headers.host;
  if (req.headers['sec-fetch-site'] === 'cross-site') return false;
  if (hosted)
    return publicSites.some(
      site => site.host === host && (!req.headers.origin || req.headers.origin === site.origin),
    );
  return (
    ['127.0.0.1', 'localhost'].some(
      name => host === new URL('http://' + name + ':' + req.socket.localPort).host,
    ) &&
    (!req.headers.origin || req.headers.origin === 'http://' + host)
  );
}

export async function readJsonBody(req, limit) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    throw new HttpError(415, '需要 JSON 请求');
  if (Number(req.headers['content-length']) > limit) throw new HttpError(413, '请求过大');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, '请求过大');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'), (key, value) => {
      if (['__proto__', 'prototype', 'constructor'].includes(key)) throw new Error();
      return value;
    });
  } catch {
    throw new HttpError(400, 'JSON 格式无效');
  }
}
