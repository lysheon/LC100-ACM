import { hosted, HttpError } from './http.js';
const loginWindow = 60000;
const loginAttemptsByIp = new Map();

function clientKey(req) {
  if (hosted) {
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  }
  return req.socket?.remoteAddress || 'local';
}

export function checkLoginRateLimit(req) {
  const now = Date.now();
  if (loginAttemptsByIp.size > 512) {
    for (const [ip, rec] of loginAttemptsByIp) {
      if (now >= rec.resetAt) loginAttemptsByIp.delete(ip);
    }
  }
  const key = clientKey(req);
  const rec = loginAttemptsByIp.get(key);
  if (!rec || now >= rec.resetAt) {
    loginAttemptsByIp.set(key, { count: 1, resetAt: now + loginWindow });
    return;
  }
  if (++rec.count > 24) throw new HttpError(429, '登录尝试过于频繁，请稍后再试');
}
