import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = await mkdtemp(join(tmpdir(), 'lc100-accounts-'));
const cli = fileURLToPath(new URL('../backend/src/server.js', import.meta.url));
let server, exited, base;
async function start(port = '0') {
  server = spawn(process.execPath, [cli, port], {
    env: { ...process.env, LC100_DATA_DIR: dir },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  exited = once(server, 'exit');
  const [banner] = await Promise.race([once(server.stdout, 'data'), exited]);
  base = String(banner).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base, '账号测试服务启动失败');
}

async function request(path, body, cookie) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const response = await fetch(base + '/api/account/' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers,
    body: JSON.stringify(body),
  });
  return {
    status: response.status,
    body: await response.json(),
    cookie: response.headers.get('set-cookie')?.split(';')[0],
  };
}

try {
  await start();
  assert.equal((await request('session')).body.user, null);
  const first = { username: '用户甲', password: 'test-password-a' };
  const second = { username: '用户乙', password: 'test-password-b' };
  const backup = {
    app: 'hot100',
    version: 1,
    data: { hot100_progress_v1: JSON.stringify({ 2: { core: { solved: true, attempts: 1 } } }) },
  };
  const a = await request('register', { ...first, backup });
  const b = await request('register', second);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal((await request('register', first)).status, 409);
  assert.equal((await request('login', { ...first, password: 'incorrect-password' })).status, 401);
  const otherLogin = await request('login', first);
  const aId = a.body.user.id;
  const op = (name, ...args) => ({ id: randomUUID(), name, args });
  const attempt = op('recordLearningAttempt', 1, 'core', 'pass', { at: 1000, lang: 'javascript' });
  const job = {
    account: aId,
    revision: 0,
    actions: [attempt, op('saveDraft', 1, 'core', 'javascript', 'answer A')],
  };
  assert.equal((await request('sync', job)).status, 401);
  assert.equal((await request('sync', job, b.cookie)).status, 409);

  const jobs = await Promise.all([
    request('sync', job, a.cookie),
    request(
      'sync',
      {
        account: aId,
        revision: 0,
        actions: [op('recordLearningAttempt', 1, 'acm', 'fail', { at: 2000, lang: 'cpp' })],
      },
      otherLogin.cookie,
    ),
  ]);
  assert.ok(jobs.every(reply => reply.status === 200 && !reply.body.rejected));
  await Promise.all(
    [a.cookie, otherLogin.cookie].map(cookie =>
      request(
        'sync',
        {
          account: aId,
          revision: 0,
          actions: [op('recordLearningAttempt', 4, 'core', 'pass', { at: 3000 })],
        },
        cookie,
      ),
    ),
  );
  assert.equal((await request('sync', job, a.cookie)).status, 200);
  const prefs = await request(
    'sync',
    {
      account: aId,
      revision: 0,
      actions: [
        ...['c', 'rust', 'typescript'].map(lang => op('setLangPref', lang)),
        op('saveDraft', 136, 'acm', 'rust', 'fn main() {}'),
        op('setListView', 'codetop'),
        op('setListFilters', { q: '', diff: 'medium', tag: '', status: '', company: '1' }),
      ],
    },
    a.cookie,
  );
  assert.equal(prefs.status, 200);
  assert.ok(!prefs.body.rejected, JSON.stringify(prefs.body.rejected));
  const firstEdit = op('saveProblemSummary', 1, '先判断边界\n再循环');
  const readSummary = (session, id) => JSON.parse(session.entries.hot100_learning_v2).problems[id].summary;
  const save = await request(
    'sync',
    {
      account: aId,
      revision: prefs.body.revision,
      actions: [firstEdit],
    },
    a.cookie,
  );
  assert.equal(save.status, 200);
  const fromOther = (
    await request('session?account=' + aId + '&since=' + prefs.body.revision, undefined, otherLogin.cookie)
  ).body;
  assert.equal(readSummary(fromOther, 1), '先判断边界\n再循环');
  const edit = await request(
    'sync',
    {
      account: aId,
      revision: fromOther.revision,
      actions: [op('saveProblemSummary', 1, '设备二修订'), op('saveProblemSummary', 2, '第二题')],
    },
    otherLogin.cookie,
  );
  assert.equal(edit.status, 200);
  const retry = await request(
    'sync',
    { account: aId, revision: save.body.revision, actions: [firstEdit] },
    a.cookie,
  );
  assert.equal(readSummary(retry.body, 1), '设备二修订');
  const readA = (await request('session', undefined, a.cookie)).body;
  assert.equal(readSummary(readA, 2), '第二题');
  assert.equal(readA.entries.hot100_lang_v1, 'typescript');
  assert.equal(readA.entries.hot100_list_view_v1, 'codetop');
  assert.equal(JSON.parse(readA.entries.hot100_list_filters_v1).company, '1');
  assert.ok(Object.values(readA.entries).includes('fn main() {}'));
  const progress = JSON.parse(readA.entries.hot100_progress_v1);
  assert.equal(progress[1].core.attempts, 1);
  assert.equal(progress[1].acm.attempts, 1);
  assert.equal(progress[2].core.solved, true);
  assert.equal(progress[4].core.attempts, 2);
  const history = JSON.parse(readA.entries.hot100_learning_v2).problems['1'].history;
  assert.equal(history.length, 2);
  assert.ok(history.some(item => item.lang === 'cpp' && item.outcome === 'fail'));
  assert.ok(Object.values(readA.entries).includes('answer A'));
  assert.ok(Object.hasOwn(JSON.parse(readA.entries.hot100_mistakes_v1), '1'));
  assert.deepEqual((await request('session', undefined, b.cookie)).body.entries, {});
  const otherUser = await request(
    'sync',
    {
      account: b.body.user.id,
      revision: 0,
      actions: [op('saveProblemSummary', 1, '乙的总结')],
    },
    b.cookie,
  );
  assert.equal(otherUser.status, 200);
  assert.equal(readSummary((await request('session', undefined, b.cookie)).body, 1), '乙的总结');
  assert.equal(readSummary((await request('session', undefined, a.cookie)).body, 1), '设备二修订');

  const port = new URL(base).port;
  server.kill();
  await exited;
  await start(port);
  assert.deepEqual((await request('session', undefined, a.cookie)).body, readA);
  assert.equal((await request('logout', { account: aId }, a.cookie)).status, 200);
  assert.equal((await request('session', undefined, a.cookie)).body.user, null);
  assert.equal((await request('sync', job, a.cookie)).status, 401);
  const again = await request('login', first);
  assert.deepEqual((await request('session', undefined, again.cookie)).body.entries, readA.entries);
  console.log('通过游客迁移、总结跨设备同步、账号隔离、并发与重试、退出登录和重启持久化校验');
} finally {
  if (server) {
    server.kill();
    await exited;
  }
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
}
