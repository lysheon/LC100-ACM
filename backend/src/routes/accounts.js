import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { MAX_BACKUP_BYTES } from '../../../shared/records/index.js';
import { hosted, HttpError, isSiteRequest, json, readJsonBody } from '../middleware/http.js';
import { checkLoginRateLimit } from '../middleware/login-limit.js';
import { defaultDataDirectory } from '../config/data.js';
import { openAccounts } from '../database/accounts.js';
const derive = promisify(scrypt);
const sessionAge = 14 * 24 * 60 * 60;
const tokenHash = token => createHash('sha256').update(token).digest('hex');
function credentials(body) {
  const name = typeof body.username === 'string' ? body.username.trim().normalize('NFKC') : '';
  if (!name) throw new HttpError(400, '请输入用户名');
  if (typeof body.password !== 'string' || !body.password) {
    throw new HttpError(400, '请输入密码');
  }
  return { name, login: name.toLowerCase() };
}
export async function accountHandler(dataDirectory = process.env.LC100_DATA_DIR || defaultDataDirectory()) {
  const accounts = await openAccounts(dataDirectory);

  function cookieName(req) {
    return hosted ? '__Host-lc100_session' : 'lc100_session_' + req.socket.localPort;
  }
  function sessionHash(req) {
    const prefix = cookieName(req) + '=';
    const token = (req.headers.cookie || '')
      .split(/;\s*/)
      .find(item => item.startsWith(prefix))
      ?.slice(prefix.length);
    return token && tokenHash(token);
  }
  function currentUser(req) {
    const hash = sessionHash(req);
    return hash && accounts.sessionUser(hash);
  }
  async function handle(req, res, path) {
    try {
      if (!isSiteRequest(req)) throw new HttpError(403, '账号请求来源无效');
      const hash = sessionHash(req);
      if (path === 'session' && req.method === 'GET') {
        const user = hash && accounts.sessionUser(hash);
        const params = new URL(req.url, 'http://localhost').searchParams;
        return json(res, 200, user ? accounts.readSession(user, params) : { user: null });
      }
      if ((path === 'submission' || path === 'backup') && req.method === 'GET') {
        const current = hash && accounts.sessionUser(hash);
        if (!current) throw new HttpError(401, '请先登录');
        const params = new URL(req.url, 'http://localhost').searchParams;
        if (params.get('account') !== current.id) throw new HttpError(409, '账号已切换，请刷新页面');
        let detail;
        try {
          if (path === 'backup')
            return json(res, 200, accounts.backup(current.id, params.get('code') !== '0'));
          detail = accounts.submission(current.id, Number(params.get('problem')), params.get('id'));
        } catch (error) {
          if (error.code) throw error;
          throw new HttpError(400, error.message);
        }
        if (!detail) throw new HttpError(404, '这次提交没有保存代码');
        return json(res, 200, detail);
      }
      if (req.method !== 'POST') throw new HttpError(405, '请求方式无效');
      const body = await readJsonBody(
        req,
        ['login', 'logout', 'password'].includes(path) ? 4096 : MAX_BACKUP_BYTES * 2,
      );
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, '请求格式无效');
      const cookieOptions = hosted ? '; Secure; Path=/' : '; Path=/api/account';
      const setCookie = (value, age) =>
        res.setHeader(
          'Set-Cookie',
          cookieName(req) + '=' + value + '; HttpOnly; SameSite=Strict' + cookieOptions + '; Max-Age=' + age,
        );
      if (path === 'login' || path === 'register') {
        checkLoginRateLimit(req);
        const { name, login } = credentials(body);
        const existing = path === 'login' && accounts.byLogin(login);
        const salt = existing?.salt || randomBytes(16);
        const digest = await derive(body.password, salt, 64, {
          N: 32768,
          r: 8,
          p: 3,
          maxmem: 64 * 1024 * 1024,
        });
        if (path === 'login' && (!existing || !timingSafeEqual(existing.digest, digest)))
          throw new HttpError(401, '用户名或密码错误');
        const fresh = randomBytes(32).toString('hex');
        const account = accounts.login({
          existing,
          login,
          name,
          salt,
          digest,
          backup: body.backup,
          previous: hash,
          token: tokenHash(fresh),
          expires: Date.now() + sessionAge * 1000,
        });
        setCookie(fresh, sessionAge);
        return json(res, 200, { user: account });
      }
      if (!['sync', 'logout', 'password'].includes(path)) throw new HttpError(404, '接口不存在');
      // 请求体读取期间，其他标签页可能已退出或更换账号。
      const current = hash && accounts.sessionUser(hash);
      if (!current) throw new HttpError(401, '登录已失效，请重新登录');
      if (body.account !== current.id) throw new HttpError(409, '账号已切换，请刷新页面');
      if (path === 'sync') return json(res, 200, accounts.sync(current.id, body));
      if (path === 'password') {
        checkLoginRateLimit(req);
        if (typeof body.oldPassword !== 'string' || !body.oldPassword)
          throw new HttpError(400, '请输入当前密码');
        if (typeof body.newPassword !== 'string' || !body.newPassword) {
          throw new HttpError(400, '请输入新密码');
        }
        const existing = accounts.credentials(current.id);
        if (!existing) throw new HttpError(401, '登录已失效，请重新登录');
        const oldDigest = await derive(body.oldPassword, existing.salt, 64, {
          N: 32768,
          r: 8,
          p: 3,
          maxmem: 64 * 1024 * 1024,
        });
        if (!timingSafeEqual(existing.digest, oldDigest)) throw new HttpError(401, '当前密码不正确');
        const nextSalt = randomBytes(16);
        const nextDigest = await derive(body.newPassword, nextSalt, 64, {
          N: 32768,
          r: 8,
          p: 3,
          maxmem: 64 * 1024 * 1024,
        });
        const fresh = randomBytes(32).toString('hex');
        accounts.changePassword({
          id: current.id,
          salt: nextSalt,
          digest: nextDigest,
          token: tokenHash(fresh),
          expires: Date.now() + sessionAge * 1000,
        });
        setCookie(fresh, sessionAge);
        return json(res, 200, { ok: true });
      }
      accounts.logout(hash);
      setCookie('', 0);
      return json(res, 200, { user: null });
    } catch (error) {
      if (!res.destroyed)
        json(res, error.status || 500, { error: error.status ? error.message : '账号服务暂时不可用' });
    }
  }
  return { handle, currentUser };
}
