import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { checkEditorScroll } from './editor-scroll.mjs';
import { checkSubmissions, checkOlderSubmissions } from './submissions.mjs';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';
import { codeTopExtraIds } from '../../problems/collections/index.js';
import { loadProblem } from '../../problems/index.js';
const dir = await mkdtemp(join(tmpdir(), 'lc100-browser-'));
const args = ['backend/src/server.js', '0'];
if (process.env.LC100_TEST_DEV === '1') args.push('--dev');
const service = spawn(process.execPath, args, {
  env: { ...process.env, LC100_DATA_DIR: dir },
  stdio: ['ignore', 'pipe', 'inherit'],
  windowsHide: true,
});
const closed = once(service, 'exit');
let browser;
try {
  const [line] = await Promise.race([once(service.stdout, 'data'), once(service, 'exit')]);
  const base = String(line).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base);
  browser = await chromium.launch({
    channel: process.env.LC100_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chrome'),
    headless: true,
  });
  const p = await browser.newPage({ viewport: { width: 1430, height: 880 } });
  const errors = [];
  p.on('pageerror', e => errors.push(p.url() + '\n' + (e.stack || e.message)));
  p.setDefaultTimeout(11000);
  const post = async (name, data) => {
    const r = await p.request.post(base + '/api/account/' + name, { data, headers: { Origin: base } });
    const res = await r.json();
    assert.equal(r.status(), 200, res.error);
    return res;
  };
  const credentials = { username: 'PracticeTest', password: randomUUID() };
  const user = (await post('register', credentials)).user;
  const op = (name, ...args) => ({ id: randomUUID(), name, args });

  const solution = (await loadProblem(103)).solutions;
  const saved = await post('sync', {
    account: user.id,
    revision: 0,
    actions: [
      op('setLangPref', 'python'),
      op('saveDraft', 103, 'core', 'python', solution.core.python),
      op('saveDraft', 103, 'acm', 'python', solution.acm.python),
    ],
  });
  assert.ok(!saved.rejected);
  const click = async selector => p.locator(selector).click();
  const wait = async selector => p.locator(selector).first().waitFor();
  const count = async n => {
    await p.waitForFunction(n => document.querySelectorAll('.plist-row').length === n, n);
  };
  await p.goto(base + '/#/');
  await wait('[data-source="codetop"]');
  await count(100);
  assert.equal(await p.locator('.progress-pill strong').textContent(), '0 / 100');
  await p.fill('#f-q', '103');
  assert.equal(await p.locator('.plist-row[data-pid="103"]').count(), 0);
  await click('[data-source="codetop"]');
  assert.equal(await p.locator('.hero-title').innerText(), 'CodeTop');
  assert.ok(!(await p.locator('body').innerText()).includes('补充题'));
  await wait('.plist-row[data-pid="103"]');
  assert.equal(await p.locator('.progress-pill strong').textContent(), '0 / 121');
  await p.fill('#f-q', '');
  await count(121);
  assert.equal(await p.locator('.plist-row').count(), 121);
  console.log('list checked');
  const theme = await p.locator('html').getAttribute('data-theme');
  if (theme !== 'dark') await click('[data-toggle-theme]');
  assert.equal(await p.locator('html').getAttribute('data-theme'), 'dark');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(250);
  assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await p.setViewportSize({ width: 1430, height: 880 });
  await click('.plist-row[data-pid="103"] .ptitle a');
  await wait('#content-tab-desc');
  await wait('.monaco-editor .view-lines');
  assert.equal(await p.locator('html').getAttribute('data-theme'), 'dark');
  await click('[data-toggle-theme]');
  assert.equal(await p.locator('html').getAttribute('data-theme'), 'light');
  await click('#timer-toggle');
  await wait('#timer-reset');
  await click('#timer-toggle');
  assert.equal(await p.locator('#timer-toggle').getAttribute('aria-pressed'), 'false');
  await click('#timer-reset');
  assert.equal(await p.locator('#timer-display').textContent(), '00:00');
  await click('[data-mode=core]');
  await click('#console-tab-input');
  await click('#custom-sample');
  const verify = async (selector, title) => {
    const network = p.waitForResponse(
      r => r.request().method() === 'POST' && r.url() === base + '/api/judge',
    );
    await click(selector);
    const resp = await network;
    assert.equal(resp.status(), 200);
    await p.locator('#run-btn:enabled').waitFor({ timeout: 30000 });
    const result = await p.locator('#results-head .verdict-title').innerText();
    const body = await p.locator('#results-body').innerText();
    console.log(selector, result, body.slice(0, 100).replace(/\s+/g, ' '));
    assert.equal(result, title);
    assert.ok(!body.includes('实际输出末尾缺少换行'));
  };

  await verify('#custom-run', '自测通过');
  await verify('#run-btn', '全部通过 (8/8)');
  await click('[data-mode=acm]');
  await click('#console-tab-input');
  await click('#custom-sample');
  await verify('#custom-run', '自测通过');
  await verify('#run-btn', '全部通过 (8/8)');
  await checkSubmissions(p, base, solution);
  await click('#content-tab-solution');
  if (await p.locator('#reveal-btn').isVisible()) await click('#reveal-btn');
  await wait('.sol-compare-table');
  assert.equal(await p.locator('.sol-compare-table tbody tr').count(), 2);
  assert.equal(await p.locator('#panel-body a[href*="/solutions/"]').count(), 3);
  await click('#content-tab-summary');
  await p.locator('#panel-body textarea').fill('103：逐层扫描');
  await p.waitForTimeout(1000);
  await p.reload();
  await click('#content-tab-summary');
  assert.equal(await p.locator('#panel-body textarea').inputValue(), '103：逐层扫描');
  await p.goto(base + '/#/');
  await count(121);
  assert.equal(await p.locator('.progress-pill strong').textContent(), '1 / 121');
  await click('[data-source="study"]');
  await count(100);
  assert.equal(await p.locator('.progress-pill strong').textContent(), '0 / 100');
  await click('[data-source="codetop"]');
  await count(121);
  console.log('check all guides');
  for (const id of codeTopExtraIds) {
    await p.goto(base + '/#/problem/' + id);
    await p.waitForFunction(
      id => document.querySelector('a.lc-link')?.getAttribute('href')?.includes(id),
      (await loadProblem(id)).slug,
    );
    await click('#content-tab-solution');
    if (await p.locator('#reveal-btn').isVisible()) await click('#reveal-btn');
    await wait('.sol-compare-table');
    assert.equal(await p.locator('.sol-compare-table tbody tr').count(), 2);
    assert.equal(await p.locator('#panel-body a[href*="/solutions/"]').count(), 3);
  }
  await checkEditorScroll(p);
  await checkOlderSubmissions(p, base, post, user.id, op);
  assert.deepEqual(errors, []);
  console.log('双模式提交、题单切换、总结持久化和 CodeTop 题解通过');
} catch (e) {
  console.log('failed', e.message);
  throw e;
} finally {
  await browser?.close();
  service.kill();
  await closed;
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
}
