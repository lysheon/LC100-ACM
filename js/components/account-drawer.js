import { accountsAvailable, changeAccount, changePassword, getLearningState, getMistakes, getProgress, refreshRecords, syncError, user } from '../account.js';
import { problems } from '../../problems/index.js';
import { closeDrawer, openDrawer } from './drawer.js';

const labels = {
  core: '核心代码', acm: 'ACM', pass: '通过', fail: '未通过', error: '运行错误',
  cpp: 'C++', javascript: 'JS', python: 'Python', go: 'Go', java: 'Java',
};
const titles = new Map(problems.map((p) => [p.id, p.title]));
const formatTime = new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const USER_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
const LOCK_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
const EYE_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';
const ALERT_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hasGuestRecords() {
  if (Object.keys(getProgress()).length || Object.keys(getMistakes()).length || Object.keys(getLearningState().problems).length) return true;
  return Object.keys(localStorage).some((key) => key.startsWith('hot100_draft_v2:') || key === 'hot100_drafts_v1' || key === 'hot100_custom_v1');
}

function showLogin(options = {}) {
  const fromProblem = options.reason === 'problem';
  const defaultSub = fromProblem
    ? '登录后可跨会话同步本题草稿、刷题进度与错题复习队列。'
    : '同步已通过题目、错题复习队列与代码草稿。';
  openDrawer({
    title: '刷题账号',
    bodyHtml: `
      <div class="account-shell">
        <p class="account-lead" data-hero-sub>${defaultSub}</p>
        <form class="account-form" novalidate>
          <div class="seg account-seg" role="tablist" aria-label="账号操作">
            <button type="button" role="tab" data-auth-tab="login" aria-selected="true" class="active">登录</button>
            <button type="button" role="tab" data-auth-tab="register" aria-selected="false">创建账号</button>
          </div>
          <div class="account-field">
            <label for="acc-username">用户名</label>
            <div class="account-input-wrap">
              <span class="account-input-icon">${USER_SVG}</span>
              <input id="acc-username" name="username" autocomplete="username" maxlength="32" placeholder="输入用户名" required>
            </div>
            <span class="account-hint" data-user-hint hidden>支持 2–32 位字母、汉字、数字、_ 或 -</span>
          </div>
          <div class="account-field">
            <label for="acc-password">密码</label>
            <div class="account-input-wrap">
              <span class="account-input-icon">${LOCK_SVG}</span>
              <input id="acc-password" name="password" type="password" autocomplete="current-password" maxlength="128" placeholder="输入密码" required>
              <button type="button" class="account-eye" data-toggle-pwd aria-label="显示密码" title="显示密码">${EYE_SVG}</button>
            </div>
            <span class="account-hint" data-pwd-hint hidden>至少 8 个字符（最长 128 位）</span>
          </div>
          <label class="account-copy-card" hidden>
            <input type="checkbox" name="copyGuest" checked>
            <span>
              <strong>迁移当前游客记录到新账号</strong>
              <small>包含已做题目、错题本与代码草稿（原浏览器游客记录会保留）</small>
            </span>
          </label>
          <div class="account-alert" role="status" hidden>
            ${ALERT_SVG}
            <span data-alert-text></span>
          </div>
          <button type="submit" class="btn primary account-submit">登录</button>
        </form>
      </div>
    `,
    onMount(panel) {
      let path = 'login';
      const form = panel.querySelector('form');
      const { username, password, copyGuest } = form.elements;
      const submit = form.querySelector('[type=submit]');
      const alertBox = form.querySelector('.account-alert');
      const alertText = form.querySelector('[data-alert-text]');
      const heroSub = panel.querySelector('[data-hero-sub]');
      const userHint = panel.querySelector('[data-user-hint]');
      const pwdHint = panel.querySelector('[data-pwd-hint]');
      const copyCard = form.querySelector('.account-copy-card');
      const eyeBtn = form.querySelector('[data-toggle-pwd]');
      const hasRecords = hasGuestRecords();

      const setError = (msg) => {
        alertText.textContent = msg || '';
        alertBox.hidden = !msg;
      };

      eyeBtn.addEventListener('click', () => {
        const show = password.type === 'password';
        password.type = show ? 'text' : 'password';
        eyeBtn.innerHTML = show ? EYE_OFF_SVG : EYE_SVG;
        eyeBtn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
        eyeBtn.title = show ? '隐藏密码' : '显示密码';
      });

      form.querySelectorAll('[data-auth-tab]').forEach((tab) =>
        tab.addEventListener('click', () => {
          path = tab.dataset.authTab;
          const register = path === 'register';
          heroSub.textContent = register
            ? '设置用户名与密码，独立保存刷题进度与错题记录。'
            : defaultSub;
          submit.textContent = register ? '创建并登录' : '登录';
          username.placeholder = register ? '2–32 位字符（支持汉字/字母/数字）' : '输入用户名';
          password.autocomplete = register ? 'new-password' : 'current-password';
          password.minLength = register ? 8 : 1;
          password.placeholder = register ? '至少 8 个字符' : '输入密码';
          userHint.hidden = !register;
          pwdHint.hidden = !register;
          copyCard.hidden = !register || !hasRecords;
          setError('');
          form.querySelectorAll('[data-auth-tab]').forEach((button) => {
            const active = button === tab;
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', String(active));
          });
        })
      );

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (submit.disabled) return;
        const name = username.value.trim();
        const pwd = password.value;
        if (!name) {
          setError('请输入用户名');
          username.focus();
          return;
        }
        if (path === 'register' && pwd.length < 8) {
          setError('密码长度至少需要 8 个字符');
          password.focus();
          return;
        }
        if (!pwd) {
          setError('请输入密码');
          password.focus();
          return;
        }
        submit.disabled = true;
        submit.textContent = path === 'register' ? '创建中…' : '登录中…';
        setError('');
        try {
          await changeAccount(path, { username: name, password: pwd }, copyGuest.checked);
        } catch (error) {
          setError(error.message || '操作失败，请重试');
          submit.disabled = false;
          submit.textContent = path === 'register' ? '创建并登录' : '登录';
        }
      });

      username.focus();
    },
  });
}

function showRecords() {
  const progress = Object.values(getProgress());
  const solved = progress.filter((p) => p?.core?.solved || p?.acm?.solved).length;
  const attempts = progress
    .flatMap((p) => [p?.core?.attempts, p?.acm?.attempts])
    .reduce((n, value) => n + (Number.isSafeInteger(value) && value > 0 ? value : 0), 0);
  const history = Object.entries(getLearningState().problems)
    .flatMap(([id, p]) =>
      p.history.filter((h) => Number.isFinite(h.at) && typeof h.outcome === 'string').map((h) => ({ ...h, id: Number(id) }))
    )
    .sort((a, b) => b.at - a.at)
    .slice(0, 15);
  const initial = (user.name || 'U').trim().slice(0, 1).toUpperCase();

  openDrawer({
    title: '个人中心',
    bodyHtml: `
      <div class="account-shell">
        <div class="account-profile-head">
          <div class="account-avatar" aria-hidden="true">${escapeHtml(initial)}</div>
          <div class="account-profile-meta">
            <strong>${escapeHtml(user.name)}</strong>
            <span class="account-sync-pill" data-sync-pill>${syncError ? '待同步' : '记录已同步'}</span>
          </div>
        </div>
        <dl class="account-stats">
          <div><dt>已通过</dt><dd>${solved}</dd></div>
          <div><dt>提交次数</dt><dd>${attempts}</dd></div>
          <div><dt>错题数</dt><dd>${Object.keys(getMistakes()).length}</dd></div>
        </dl>
        <div class="account-section-head">
          <h3 class="account-heading">最近记录</h3>
          <span>最多展示 15 条</span>
        </div>
        <ul class="account-history"></ul>
        <div class="account-alert" role="status" hidden>
          ${ALERT_SVG}
          <span data-alert-text></span>
        </div>
        <details class="account-pwd-box">
          <summary>修改密码</summary>
          <form class="account-pwd-form" novalidate>
            <div class="account-field">
              <label for="acc-old-pwd">当前密码</label>
              <div class="account-input-wrap">
                <span class="account-input-icon">${LOCK_SVG}</span>
                <input id="acc-old-pwd" name="oldPassword" type="password" autocomplete="current-password" maxlength="128" placeholder="输入当前密码" required>
                <button type="button" class="account-eye" data-toggle-pwd aria-label="显示密码" title="显示密码">${EYE_SVG}</button>
              </div>
            </div>
            <div class="account-field">
              <label for="acc-new-pwd">新密码</label>
              <div class="account-input-wrap">
                <span class="account-input-icon">${LOCK_SVG}</span>
                <input id="acc-new-pwd" name="newPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="至少 8 个字符" required>
                <button type="button" class="account-eye" data-toggle-pwd aria-label="显示密码" title="显示密码">${EYE_SVG}</button>
              </div>
            </div>
            <div class="account-field">
              <label for="acc-confirm-pwd">确认新密码</label>
              <div class="account-input-wrap">
                <span class="account-input-icon">${LOCK_SVG}</span>
                <input id="acc-confirm-pwd" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="再次输入新密码" required>
                <button type="button" class="account-eye" data-toggle-pwd aria-label="显示密码" title="显示密码">${EYE_SVG}</button>
              </div>
            </div>
            <div class="account-pwd-foot">
              <span class="account-pwd-status" data-pwd-status role="status" aria-live="polite"></span>
              <button type="submit" class="btn small primary">更新密码</button>
            </div>
          </form>
        </details>
        <div class="account-buttons">
          <button type="button" class="btn" data-retry hidden>重试同步</button>
          <button type="button" class="btn ghost" data-logout>退出登录</button>
        </div>
      </div>
    `,
    onMount(panel) {
      const list = panel.querySelector('ul');
      if (!history.length) {
        list.innerHTML = '<li class="account-empty">提交一道题后，最近做题记录会显示在这里。</li>';
      } else {
        for (const entry of history) {
          const item = document.createElement('li');
          item.className = 'account-history-item';
          const top = document.createElement('div');
          top.className = 'account-history-top';
          const link = document.createElement('a');
          link.href = '#/problem/' + entry.id;
          link.textContent = entry.id + '. ' + (titles.get(entry.id) || '本地题目');
          link.addEventListener('click', closeDrawer);
          const badge = document.createElement('span');
          badge.className = 'account-outcome ' + entry.outcome;
          badge.textContent = labels[entry.outcome] || entry.outcome;
          top.append(link, badge);

          const detail = document.createElement('small');
          const mode = entry.type === 'review' ? '复习' : labels[entry.mode];
          const time = new Date(entry.at);
          detail.textContent = [Number.isFinite(time.getTime()) && formatTime.format(time), mode, labels[entry.lang]]
            .filter(Boolean)
            .join(' · ');
          item.append(top, detail);
          list.append(item);
        }
      }
      const alertBox = panel.querySelector('.account-alert');
      const alertText = panel.querySelector('[data-alert-text]');
      const syncPill = panel.querySelector('[data-sync-pill]');
      const retry = panel.querySelector('[data-retry]');
      const update = () => {
        alertText.textContent = syncError || '';
        alertBox.hidden = !syncError;
        retry.hidden = !syncError;
        syncPill.textContent = syncError ? '待同步' : '记录已同步';
        syncPill.classList.toggle('warn', Boolean(syncError));
      };
      update();
      window.addEventListener('lc100-sync', update);
      retry.onclick = () => openAccountDrawer();
      const pwdForm = panel.querySelector('.account-pwd-form');
      const pwdStatus = panel.querySelector('[data-pwd-status]');
      const pwdSubmit = pwdForm.querySelector('[type=submit]');
      pwdForm.querySelectorAll('[data-toggle-pwd]').forEach((eyeBtn) => {
        const input = eyeBtn.parentElement?.querySelector('input');
        if (!input) return;
        eyeBtn.addEventListener('click', () => {
          const show = input.type === 'password';
          input.type = show ? 'text' : 'password';
          eyeBtn.innerHTML = show ? EYE_OFF_SVG : EYE_SVG;
          eyeBtn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
          eyeBtn.title = show ? '隐藏密码' : '显示密码';
        });
      });
      const setPwdStatus = (msg, ok = false) => {
        pwdStatus.textContent = msg || '';
        pwdStatus.classList.toggle('ok', ok);
        pwdStatus.classList.toggle('err', Boolean(msg) && !ok);
      };
      pwdForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (pwdSubmit.disabled) return;
        const oldPwd = pwdForm.elements.oldPassword.value;
        const newPwd = pwdForm.elements.newPassword.value;
        const confirmPwd = pwdForm.elements.confirmPassword.value;
        if (!oldPwd) return setPwdStatus('请输入当前密码');
        if (newPwd.length < 8 || newPwd.length > 128) return setPwdStatus('新密码长度需为 8–128 个字符');
        if (newPwd !== confirmPwd) return setPwdStatus('两次输入的新密码不一致');
        if (newPwd === oldPwd) return setPwdStatus('新密码不能与当前密码相同');
        pwdSubmit.disabled = true;
        pwdSubmit.textContent = '更新中…';
        setPwdStatus('');
        try {
          await changePassword(oldPwd, newPwd);
          pwdForm.reset();
          setPwdStatus('密码已更新，其他设备会话已失效', true);
        } catch (error) {
          setPwdStatus(error.message || '修改失败，请重试');
        } finally {
          pwdSubmit.disabled = false;
          pwdSubmit.textContent = '更新密码';
        }
      });
      const logout = panel.querySelector('[data-logout]');
      logout.onclick = async () => {
        logout.disabled = true;
        logout.textContent = '退出中…';
        try {
          await changeAccount('logout');
        } catch (error) {
          alertText.textContent = error.message || '退出失败';
          alertBox.hidden = false;
          logout.disabled = false;
          logout.textContent = '退出登录';
        }
      };
      return () => window.removeEventListener('lc100-sync', update);
    },
  });
}

export async function openAccountDrawer(options = {}) {
  if (!accountsAvailable) return;
  if (!user) return showLogin(options);
  if (await refreshRecords()) showRecords();
}
