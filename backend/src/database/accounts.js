import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { bindRecordStorage, exportAll, importAll } from '../../../shared/records/index.js';
import { getSubmission, SUBMISSION_PREFIX } from '../../../shared/records/submissions.js';
import { applyAction } from '../../../shared/records/account-actions.js';
import { HttpError } from '../middleware/http.js';
import { createSqliteCompat } from './sqlite.js';

export async function openAccounts(dataDirectory) {
  mkdirSync(dataDirectory, { recursive: true, mode: 0o700 });
  const db = await createSqliteCompat(join(dataDirectory, 'accounts.sqlite3'));
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = NORMAL');
  db.pragma('busy_timeout = 5000');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, login TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      salt BLOB NOT NULL, digest BLOB NOT NULL, revision INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires);
    CREATE TABLE IF NOT EXISTS records (
      user_id TEXT NOT NULL REFERENCES users(id), key TEXT NOT NULL, value TEXT NOT NULL,
      PRIMARY KEY(user_id, key)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS applied (
      user_id TEXT NOT NULL REFERENCES users(id), id TEXT NOT NULL, PRIMARY KEY(user_id, id)
    ) WITHOUT ROWID;
  `);
  const all = db.prepare('SELECT key, value FROM records WHERE user_id=? AND key NOT GLOB ?');
  const get = db.prepare('SELECT value FROM records WHERE user_id=? AND key=?').pluck();
  const put = db.prepare(
    'INSERT INTO records VALUES(?,?,?) ON CONFLICT(user_id,key) DO UPDATE SET value=excluded.value',
  );
  const del = db.prepare('DELETE FROM records WHERE user_id=? AND key=?');
  const seen = db.prepare('INSERT OR IGNORE INTO applied VALUES(?,?)');
  const version = db.prepare('SELECT revision FROM users WHERE id=?').pluck();
  const sessionUser = db.prepare(
    'SELECT u.id, u.name FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?',
  );
  const rows = id => all.all(id, SUBMISSION_PREFIX + '*').map(row => [row.key, row.value]);
  const snapshot = id => Object.fromEntries(rows(id));

  // SQLite 事务与 store 的操作均同步，切换存储只覆盖这次调用。
  function withRecords(id, fn) {
    bindRecordStorage({
      getItem: key => get.get(id, key) ?? null,
      setItem: (key, value) => put.run(id, key, value),
      removeItem: key => del.run(id, key),
      entries: () => rows(id),
    });
    try {
      return fn();
    } finally {
      bindRecordStorage(null);
    }
  }

  function register(login, name, salt, digest, backup) {
    if (db.prepare('SELECT 1 FROM users WHERE login=?').get(login))
      throw new HttpError(409, '该用户名已被使用');
    const id = randomUUID();
    db.prepare('INSERT INTO users(id,login,name,salt,digest) VALUES(?,?,?,?,?)').run(
      id,
      login,
      name,
      salt,
      digest,
    );
    if (backup) {
      try {
        withRecords(id, () => importAll(backup));
      } catch (error) {
        throw new HttpError(400, error.message);
      }
    }
    return { id, name };
  }
  const sync = db.transaction((id, body) => {
    if (
      !Array.isArray(body.actions) ||
      !body.actions.length ||
      body.actions.length > 32 ||
      !Number.isSafeInteger(body.revision)
    ) {
      throw new HttpError(400, '同步请求无效');
    }
    const previous = version.get(id);
    let changed = false,
      duplicate = false;
    const rejected = [];
    withRecords(id, () => {
      for (const action of body.actions) {
        if (!action || typeof action.id !== 'string' || !/^[\da-f-]{36}$/i.test(action.id))
          throw new HttpError(400, '操作标识无效');
        if (!seen.run(id, action.id).changes) {
          duplicate = true;
          continue;
        }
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
    if (params.get('account') === user.id && params.get('since') === String(revision))
      return { user, revision };
    return { user, revision, entries: snapshot(user.id) };
  });

  const login = db.transaction(
    ({ existing, login, name, salt, digest, backup, previous, token, expires }) => {
      const owner = existing || register(login, name, salt, digest, backup);
      db.prepare('DELETE FROM sessions WHERE expires<=? OR token=?').run(Date.now(), previous ?? '');
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(token, owner.id, expires);
      return { id: owner.id, name: owner.name };
    },
  );
  const changePassword = db.transaction(({ id, salt, digest, token, expires }) => {
    db.prepare('UPDATE users SET salt=?, digest=? WHERE id=?').run(salt, digest, id);
    db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(token, id, expires);
  });
  return {
    byLogin: name => db.prepare('SELECT * FROM users WHERE login=?').get(name),
    credentials: id => db.prepare('SELECT salt, digest FROM users WHERE id=?').get(id),
    sessionUser: hash => sessionUser.get(hash, Date.now()),
    logout: hash => db.prepare('DELETE FROM sessions WHERE token=?').run(hash),
    login: data => login.immediate(data),
    changePassword: data => changePassword.immediate(data),
    sync: (id, body) => sync.immediate(id, body),
    readSession,
    submission: (id, problemId, submissionId) =>
      withRecords(id, () => getSubmission(problemId, submissionId)),
    backup: db.transaction((id, includeCode) => withRecords(id, () => exportAll({ includeCode }))),
  };
}
