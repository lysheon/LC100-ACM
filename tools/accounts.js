import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { bindRecordStorage, importAll, MAX_BACKUP_BYTES } from '../js/store.js';
import { applyAction } from '../js/account-actions.js';
import { hosted, HttpError, isSiteRequest, json, readJsonBody } from './http.js';

let BetterSqlite;
try {
  BetterSqlite = (await import('better-sqlite3')).default;
} catch {
  BetterSqlite = null;
}

async function createSqliteCompat(filePath) {
  if (BetterSqlite) return new BetterSqlite(filePath);
  const { DatabaseSync } = await import('node:sqlite');
  const raw = new DatabaseSync(filePath);
  let txDepth = 0;
  function wrapStmt(stmt, plucked = false) {
    return {
      pluck(enable = true) { return wrapStmt(stmt, enable); },
      get(...args) {
        const row = stmt.get(...args);
        if (!plucked || row == null) return row;
        const keys = Object.keys(row);
        return keys.length ? row[keys[0]] : undefined;
      },
      all(...args) {
        const rows = stmt.all(...args);
        if (!plucked) return rows;
        return rows.map((row) => {
          const keys = Object.keys(row);
          return keys.length ? row[keys[0]] : undefined;
        });
      },
      run(...args) {
        const res = stmt.run(...args);
        return { changes: Number(res.changes), lastInsertRowid: res.lastInsertRowid };
      },
    };
  }
  function makeTx(fn, beginSql = 'BEGIN') {
    const run = (...args) => {
      const sp = txDepth > 0 ? `sp_${txDepth}` : null;
      raw.exec(sp ? `SAVEPOINT ${sp}` : beginSql);
      txDepth++;
      try {
        const out = fn(...args);
        raw.exec(sp ? `RELEASE SAVEPOINT ${sp}` : 'COMMIT');
        return out;
      } catch (err) {
        try { raw.exec(sp ? `ROLLBACK TO SAVEPOINT ${sp}` : 'ROLLBACK'); } catch { /* ignore */ }
        throw err;
      } finally {
        txDepth--;
      }
    };
    run.immediate = (...args) => makeTx(fn, 'BEGIN IMMEDIATE')(...args);
    return run;
  }
  return {
    pragma(sql) { raw.exec('PRAGMA ' + sql); },
    exec(sql) { raw.exec(sql); },
    prepare(sql) { return wrapStmt(raw.prepare(sql)); },
    transaction(fn) { return makeTx(fn); },
  };
}

const derive = promisify(scrypt);
const sessionAge = 14 * 24 * 60 * 60;
const tokenHash = token => createHash('sha256').update(token).digest('hex');
const loginWindow = 60000;
const loginAttemptsByIp = new Map();

function clientKey(req) {
  if (hosted) {
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  }
  return req.socket?.remoteAddress || 'local';
}

function checkLoginRateLimit(req) {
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

function credentials(body) {
  const name = typeof body.username === 'string' ? body.username.trim().normalize('NFKC') : '';
  if (!/^[\p{L}\p{N}_-]{2,32}$/u.test(name)) throw new HttpError(400, '用户名需为 2–32 个字母、汉字、数字、下划线或短横线');
  if (typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 128) {
    throw new HttpError(400, '密码长度需为 8–128 个字符');
  }
  return { name, login: name.toLowerCase() };
}

function defaultDataDirectory() {
  if (process.platform === 'win32') return join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'LC100-ACM');
  if (process.platform === 'darwin') return join(homedir(), 'Library', 'Application Support', 'LC100-ACM');
  return join(process.env.XDG_DATA_HOME || join(homedir(), '.local', 'share'), 'LC100-ACM');
}

export async function accountHandler(dataDirectory = process.env.LC100_DATA_DIR || defaultDataDirectory()) {
  mkdirSync(dataDirectory, { recursive: true, mode: 0o700 });
  const db = await createSqliteCompat(join(dataDirectory, 'accounts.sqlite3'));
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, login TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      salt BLOB NOT NULL, digest BLOB NOT NULL, revision INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS records (
      user_id TEXT NOT NULL REFERENCES users(id), key TEXT NOT NULL, value TEXT NOT NULL,
      PRIMARY KEY(user_id, key)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS applied (
      user_id TEXT NOT NULL REFERENCES users(id), id TEXT NOT NULL, PRIMARY KEY(user_id, id)
    ) WITHOUT ROWID;
  `);
  const all = db.prepare('SELECT key, value FROM records WHERE user_id=?');
  const get = db.prepare('SELECT value FROM records WHERE user_id=? AND key=?').pluck();
  const put = db.prepare('INSERT INTO records VALUES(?,?,?) ON CONFLICT(user_id,key) DO UPDATE SET value=excluded.value');
  const del = db.prepare('DELETE FROM records WHERE user_id=? AND key=?');
  const seen = db.prepare('INSERT OR IGNORE INTO applied VALUES(?,?)');
  const version = db.prepare('SELECT revision FROM users WHERE id=?').pluck();
  const sessionUser = db.prepare('SELECT u.id, u.name FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?');
  const rows = id => all.all(id).map(row => [row.key, row.value]);
  const snapshot = id => Object.fromEntries(rows(id));

  // SQLite 事务与 store 的操作均同步，切换存储只覆盖这次调用。
  function withRecords(id, fn) {
    bindRecordStorage({
      getItem: key => get.get(id, key) ?? null,
      setItem: (key, value) => put.run(id, key, value),
      removeItem: key => del.run(id, key),
      entries: () => rows(id),
    });
    try { return fn(); } finally { bindRecordStorage(null); }
  }

  function register(login, name, salt, digest, backup) {
    if (db.prepare('SELECT 1 FROM users WHERE login=?').get(login)) throw new HttpError(409, '该用户名已被使用');
    const id = randomUUID();
    db.prepare('INSERT INTO users(id,login,name,salt,digest) VALUES(?,?,?,?,?)').run(id, login, name, salt, digest);
    if (backup) {
      try { withRecords(id, () => importAll(backup)); }
      catch (error) { throw new HttpError(400, error.message); }
    }
    return { id, name };
  }
  const sync = db.transaction((id, body) => {
    if (!Array.isArray(body.actions) || !body.actions.length || body.actions.length > 32 || !Number.isSafeInteger(body.revision)) {
      throw new HttpError(400, '同步请求无效');
    }
    const previous = version.get(id);
    let changed = false, duplicate = false;
    const rejected = [];
    withRecords(id, () => {
      for (const action of body.actions) {
        if (!action || typeof action.id !== 'string' || !/^[\da-f-]{36}$/i.test(action.id)) throw new HttpError(400, '操作标识无效');
        if (!seen.run(id, action.id).changes) { duplicate = true; continue; }
        try {
          db.transaction(() => applyAction(action.name, action.args))();
          changed = true;
        } catch (error) {
          if (error.code) throw error;
          rejected.push(error.message);
        }
      }
    });
    if (changed) db.prepare('UPDATE users SET revision=revision+1 WHERE id=?').run(id);
    const result = { revision: version.get(id) };
    if (rejected.length) result.rejected = rejected;
    if (duplicate || rejected.length || previous !== body.revision) result.entries = snapshot(id);
    return result;
  });
  const readSession = db.transaction((user, params) => {
    const revision = version.get(user.id);
    if (params.get('account') === user.id && params.get('since') === String(revision)) return { user, revision };
    return { user, revision, entries: snapshot(user.id) };
  });

  function cookieName(req) {
    return hosted ? '__Host-lc100_session' : 'lc100_session_' + req.socket.localPort;
  }
  function sessionHash(req) {
    const prefix = cookieName(req) + '=';
    const token = (req.headers.cookie || '').split(/;\s*/).find(item => item.startsWith(prefix))?.slice(prefix.length);
    return token && tokenHash(token);
  }
  function currentUser(req) {
    const hash = sessionHash(req);
    return hash && sessionUser.get(hash, Date.now());
  }
  async function handle(req, res, path) {
    try {
      if (!isSiteRequest(req)) throw new HttpError(403, '账号请求来源无效');
      const hash = sessionHash(req);
      if (path === 'session' && req.method === 'GET') {
        const user = hash && sessionUser.get(hash, Date.now());
        const params = new URL(req.url, 'http://localhost').searchParams;
        return json(res, 200, user ? readSession(user, params) : { user: null });
      }
      if (req.method !== 'POST') throw new HttpError(405, '请求方式无效');
      const body = await readJsonBody(req, ['login', 'logout', 'password'].includes(path) ? 4096 : MAX_BACKUP_BYTES * 2);
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, '请求格式无效');
      const cookieOptions = hosted ? '; Secure; Path=/' : '; Path=/api/account';
      const setCookie = (value, age) => res.setHeader('Set-Cookie', cookieName(req) + '=' + value + '; HttpOnly; SameSite=Strict' + cookieOptions + '; Max-Age=' + age);
      if (path === 'login' || path === 'register') {
        checkLoginRateLimit(req);
        const { name, login } = credentials(body);
        const existing = path === 'login' && db.prepare('SELECT * FROM users WHERE login=?').get(login);
        const salt = existing?.salt || randomBytes(16);
        const digest = await derive(body.password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
        if (path === 'login' && (!existing || !timingSafeEqual(existing.digest, digest))) throw new HttpError(401, '用户名或密码错误');
        const fresh = randomBytes(32).toString('hex');
        const account = db.transaction(() => {
          const owner = existing || register(login, name, salt, digest, body.backup);
          db.prepare('DELETE FROM sessions WHERE expires<=? OR token=?').run(Date.now(), hash ?? '');
          db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(tokenHash(fresh), owner.id, Date.now() + sessionAge * 1000);
          return { id: owner.id, name: owner.name };
        }).immediate();
        setCookie(fresh, sessionAge);
        return json(res, 200, { user: account });
      }
      if (!['sync', 'logout', 'password'].includes(path)) throw new HttpError(404, '接口不存在');
      // 请求体读取期间，其他标签页可能已退出或更换账号。
      const current = hash && sessionUser.get(hash, Date.now());
      if (!current) throw new HttpError(401, '登录已失效，请重新登录');
      if (body.account !== current.id) throw new HttpError(409, '账号已切换，请刷新页面');
      if (path === 'sync') return json(res, 200, sync.immediate(current.id, body));
      if (path === 'password') {
        checkLoginRateLimit(req);
        if (typeof body.oldPassword !== 'string' || !body.oldPassword) throw new HttpError(400, '请输入当前密码');
        if (typeof body.newPassword !== 'string' || body.newPassword.length < 8 || body.newPassword.length > 128) {
          throw new HttpError(400, '新密码长度需为 8–128 个字符');
        }
        const existing = db.prepare('SELECT salt, digest FROM users WHERE id=?').get(current.id);
        if (!existing) throw new HttpError(401, '登录已失效，请重新登录');
        const oldDigest = await derive(body.oldPassword, existing.salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
        if (!timingSafeEqual(existing.digest, oldDigest)) throw new HttpError(401, '当前密码不正确');
        const nextSalt = randomBytes(16);
        const nextDigest = await derive(body.newPassword, nextSalt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
        const fresh = randomBytes(32).toString('hex');
        db.transaction(() => {
          db.prepare('UPDATE users SET salt=?, digest=? WHERE id=?').run(nextSalt, nextDigest, current.id);
          db.prepare('DELETE FROM sessions WHERE user_id=?').run(current.id);
          db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(tokenHash(fresh), current.id, Date.now() + sessionAge * 1000);
        }).immediate();
        setCookie(fresh, sessionAge);
        return json(res, 200, { ok: true });
      }
      db.prepare('DELETE FROM sessions WHERE token=?').run(hash);
      setCookie('', 0);
      return json(res, 200, { user: null });
    } catch (error) {
      if (!res.destroyed) json(res, error.status || 500, { error: error.status ? error.message : '账号服务暂时不可用' });
    }
  }
  return { handle, currentUser };
}
