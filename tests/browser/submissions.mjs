import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

// 在测试账号已经完成 LC103 的两种模式、自测各一次后运行。
export async function checkSubmissions(p, base, solution) {
  const tab = '#console-tab-history';
  const rows = p.locator('#console-history-list .submission-row');
  const modal = p.locator('dialog.submission-dialog');
  const code = modal.locator('.submission-code code');
  const editorValue = () => p.evaluate(() => window.monaco.editor.getEditors()[0].getValue());
  const setCode = text => p.evaluate(text => window.monaco.editor.getEditors()[0].setValue(text), text);
  const shot = async name => {
    if (process.env.LC100_HISTORY_SHOTS)
      await p.screenshot({ path: process.env.LC100_HISTORY_SHOTS + '/' + name + '.png' });
  };
  const verifyWidth = async () => {
    assert.ok(
      await p.evaluate(
        () =>
          document.body.scrollWidth <= innerWidth &&
          [...document.querySelectorAll('.submission-row, .submission-dialog[open]')].every(
            el => el.scrollWidth <= el.clientWidth + 1,
          ),
      ),
    );
  };
  await p.click(tab);
  assert.equal(await rows.count(), 2, '排除自测记录');
  await p.selectOption('[data-filter=mode]', 'core');
  assert.equal(await rows.count(), 1);
  await rows.first().click();
  assert.equal(await code.textContent(), solution.core.python);
  assert.match(await modal.innerText(), /8\/8/);
  await p.keyboard.press('Escape');
  await modal.waitFor({ state: 'detached' });
  assert.equal(await editorValue(), solution.acm.python);
  await p.selectOption('[data-filter=mode]', '');

  // 判题请求在途时继续输入，提交的源码必须固定，不能读成当前草稿。
  const submitted = 'print("<img src=x onerror=alert(1)>")\n';
  const draft = 'print("keep my draft")\n';
  await setCode(submitted);
  let resume;
  const wait = new Promise(resolve => {
    resume = resolve;
  });
  await p.route(
    '**/api/judge',
    async route => {
      await wait;
      await route.continue();
    },
    { times: 1 },
  );
  const request = p.waitForRequest(r => r.url().endsWith('/api/judge') && r.method() === 'POST');
  await p.click('#run-btn');
  await request;
  await setCode(draft);
  resume();
  await p.locator('#run-btn:enabled').waitFor({ timeout: 30000 });
  await p.click(tab);
  await rows.first().click();
  assert.equal(await code.textContent(), submitted);
  assert.equal(await modal.locator('img').count(), 0);
  assert.match(await modal.innerText(), /答案错误/);
  assert.match(await modal.innerText(), /预期输出/);
  await shot('wrong-answer');
  await modal.locator('[data-compare]').click();
  await modal.locator('.monaco-diff-editor').waitFor();
  await shot('compare');
  await modal.locator('[data-compare]').click();
  await modal.locator('[data-load]').click();
  await modal.locator('[data-cancel]').click();
  assert.equal(await editorValue(), draft);
  await modal.locator('.submission-close').click();
  await p.click('[data-judge-mode=exam]');
  await rows.first().click();
  await code.waitFor();
  assert.doesNotMatch(await modal.innerText(), /预期输出/);
  await p.keyboard.press('Escape');
  await p.click('[data-judge-mode=practice]');
  await shot('history');
  await verifyWidth();
  await p.reload();
  await p.locator('.monaco-editor .view-lines .view-line').first().waitFor();
  await p.click(tab);
  await p.selectOption('[data-filter=status]', 'wrongAnswer');
  assert.equal(await rows.count(), 1);
  const fetched = p.waitForResponse(r => r.url().includes('/api/account/submission?'));
  await rows.first().click();
  assert.equal((await fetched).status(), 200);
  assert.equal(await code.textContent(), submitted);
  await modal.locator('[data-load]').click();
  await modal.locator('[data-load]').click();
  await modal.waitFor({ state: 'detached' });
  assert.equal(await editorValue(), submitted);
  await p.evaluate(() => window.monaco.editor.getEditors()[0].trigger('test', 'undo'));
  assert.equal(await editorValue(), draft);
  await p.selectOption('[data-filter=lang]', 'cpp');
  assert.equal(await rows.count(), 0);
  await p.click('[data-reset-filters]');
  assert.equal(await rows.count(), 3);

  await p.goto(base + '/#/profile');
  await p.click('[data-recent-tab=all]');
  await p.fill('#profile-submissions input[type=search]', '103');
  const all = p.locator('#profile-submissions .submission-row');
  assert.equal(await all.count(), 3);
  await shot('profile');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click('[data-toggle-theme]');
  await verifyWidth();
  await all.last().click();
  assert.equal(await code.textContent(), solution.core.python);
  await verifyWidth();
  await shot('mobile-detail');
  await modal.locator('[data-load]').click();
  await modal.locator('[data-load]').click();
  await modal.waitFor({ state: 'detached' });
  await p.locator('.monaco-editor .view-lines .view-line').first().waitFor();
  assert.equal(await editorValue(), solution.core.python);
  await p.click('[data-mode=acm]');
  assert.equal(await editorValue(), draft);
  await p.click('[data-mobile-tab=result]');
  await p.click(tab);
  await verifyWidth();
  await shot('mobile-list');
  assert.equal(
    await p.locator('[data-filter=status]').evaluate(el => getComputedStyle(el).backgroundRepeat),
    'no-repeat',
  );
  await p.setViewportSize({ width: 1430, height: 880 });
  await p.click('[data-toggle-theme]');
  console.log('提交快照、筛选、详情、对比、取消与撤销、考试隐藏、看板跳转和窄屏深色布局通过');
}

// 模拟另一台设备带来的旧版记录，含两套独立的 Node.js 标准输入草稿。
export async function checkOlderSubmissions(p, base, post, account, op) {
  const old = 'console.log(input.trim())';
  const modern = "const fs = require('node:fs');\nconsole.log(42)";
  const actions = Array.from({ length: 22 }, (_, i) =>
    op('recordLearningAttempt', 1, 'core', 'fail', { at: Date.now() - 60000 * (i + 1), lang: 'java' }),
  );
  actions.push(
    op('saveDraft', 1, 'acm-node', 'javascript', modern),
    op('recordLearningAttempt', 1, 'acm', 'error', {
      lang: 'javascript',
      at: Date.now(),
      submission: {
        id: randomUUID(),
        legacyInput: true,
        code: old,
        status: 'compileError',
        passed: 0,
        total: 0,
        error: '示例编译错误',
        errorLine: 1,
      },
    }),
  );
  const synced = await post('sync', { account, revision: -1, actions });
  assert.ok(!synced.rejected);
  await p.goto(base + '/?test=history#/problem/1');
  await p.locator('.monaco-editor .view-lines .view-line').first().waitFor();
  await p.click('#console-tab-history');
  const rows = p.locator('.submission-row');
  assert.equal(await rows.count(), 20);
  await p.click('[data-page="1"]');
  assert.equal(await rows.count(), 3);
  assert.equal(await p.locator('.submission-legacy').count(), 3);
  await p.selectOption('[data-filter=status]', 'compileError');
  assert.equal(await rows.count(), 1);
  await rows.first().click();
  const modal = p.locator('.submission-dialog');
  await modal.locator('.submission-code').waitFor();
  assert.match(await modal.innerText(), /旧版 input/);
  assert.match(await modal.innerText(), /示例编译错误/);
  await modal.locator('[data-load]').click();
  await modal.locator('[data-load]').click();
  await modal.waitFor({ state: 'detached' });
  await p.locator('#legacy-input').waitFor();
  assert.equal(await p.locator('#lang-seg').inputValue(), 'javascript');
  assert.equal(await p.evaluate(() => window.monaco.editor.getEditors()[0].getValue()), old);
  await p.reload();
  await p.locator('.monaco-editor .view-lines .view-line').first().waitFor();
  assert.equal(await p.evaluate(() => window.monaco.editor.getEditors()[0].getValue()), modern);
  const check = await p.request.get(base + '/api/account/session');
  assert.ok(Object.values((await check.json()).entries).includes(old));
  console.log('历史翻页、旧记录、编译错误和新旧 JS 草稿隔离通过');
}
