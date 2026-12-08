import { accountsAvailable, changeAccount, getLearningState, getMistakes, getProgress, refreshRecords, syncError, user } from '../account.js';
import { problems } from '../../problems/index.js';
import { closeDrawer, openDrawer } from './drawer.js';

const labels = { core: '核心代码', acm: 'ACM', pass: '通过', fail: '未通过', error: '运行错误',
  cpp: 'C++', javascript: 'JS', python: 'Python', go: 'Go', java: 'Java' };
const titles = new Map(problems.map(p => [p.id, p.title]));
const formatTime = new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function hasGuestRecords() {
  if (Object.keys(getProgress()).length || Object.keys(getMistakes()).length || Object.keys(getLearningState().problems).length) return true;
  return Object.keys(localStorage).some(key => key.startsWith('hot100_draft_v2:') || key === 'hot100_drafts_v1' || key === 'hot100_custom_v1');
}

function showLogin() {
  openDrawer({
    title: '刷题账号',
    bodyHtml: `<form class="account-form">
      <div class="seg" aria-label="账号操作">
        <button type="button" data-auth-tab="login" aria-pressed="true" class="active">登录</button>
        <button type="button" data-auth-tab="register" aria-pressed="false">注册</button>
      </div>
      <label>用户名<input name="username" autocomplete="username" maxlength="32" required></label>
      <label>密码<input name="password" type="password" autocomplete="current-password" maxlength="128" required></label>
      <label class="account-copy" hidden><input type="checkbox" name="copyGuest">将此浏览器的游客记录复制到新账号</label>
      <p class="account-message" role="status"></p>
      <button type="submit" class="btn primary">登录</button>
    </form>`,
    onMount(panel) {
      let path = 'login';
      const form = panel.querySelector('form');
      const { username, password, copyGuest } = form.elements;
      const submit = form.querySelector('[type=submit]');
      const message = form.querySelector('[role=status]');
      const hasRecords = hasGuestRecords();
      form.querySelectorAll('[data-auth-tab]').forEach(tab => tab.addEventListener('click', () => {
        path = tab.dataset.authTab;
        const register = path === 'register';
        submit.textContent = register ? '创建账号' : '登录';
        password.autocomplete = register ? 'new-password' : 'current-password';
        password.minLength = register ? 8 : 1;
        password.placeholder = register ? '至少 8 个字符' : '';
        form.querySelector('.account-copy').hidden = !register || !hasRecords;
        message.textContent = '';
        form.querySelectorAll('[data-auth-tab]').forEach(button => {
          button.classList.toggle('active', button === tab);
          button.setAttribute('aria-pressed', String(button === tab));
        });
      }));
      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;
        submit.disabled = true;
        message.textContent = '';
        try { await changeAccount(path, { username: username.value, password: password.value }, copyGuest.checked); }
        catch (error) { message.textContent = error.message; submit.disabled = false; }
      });
      username.focus();
    },
  });
}

function showRecords() {
  const progress = Object.values(getProgress());
  const solved = progress.filter(p => p?.core?.solved || p?.acm?.solved).length;
  const attempts = progress.flatMap(p => [p?.core?.attempts, p?.acm?.attempts])
    .reduce((n, value) => n + (Number.isSafeInteger(value) && value > 0 ? value : 0), 0);
  const history = Object.entries(getLearningState().problems).flatMap(([id, p]) =>
    p.history.filter(h => Number.isFinite(h.at) && typeof h.outcome === 'string').map(h => ({ ...h, id: Number(id) }))
  ).sort((a, b) => b.at - a.at).slice(0, 15);
  openDrawer({
    title: user.name + '的刷题记录',
    bodyHtml: `<dl class="account-stats"><div><dt>已通过</dt><dd>${solved}</dd></div><div><dt>提交次数</dt><dd>${attempts}</dd></div><div><dt>错题</dt><dd>${Object.keys(getMistakes()).length}</dd></div></dl>
      <h3 class="account-heading">最近记录</h3><ul class="account-history"></ul>
      <p class="account-message" role="status"></p>
      <div class="account-buttons"><button class="btn" data-retry hidden>重试同步</button><button class="btn" data-logout>退出登录</button></div>`,
    onMount(panel) {
      const list = panel.querySelector('ul');
      if (!history.length) list.textContent = '提交一道题后，结果会显示在这里。';
      for (const entry of history) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#/problem/' + entry.id;
        link.textContent = entry.id + '. ' + (titles.get(entry.id) || '本地题目');
        link.addEventListener('click', closeDrawer);
        const detail = document.createElement('small');
        const mode = entry.type === 'review' ? '复习' : labels[entry.mode];
        const time = new Date(entry.at);
        detail.textContent = [Number.isFinite(time.getTime()) && formatTime.format(time), mode, labels[entry.lang], labels[entry.outcome]].filter(Boolean).join(' · ');
        item.append(link, detail);
        list.append(item);
      }
      const message = panel.querySelector('[role=status]');
      const retry = panel.querySelector('[data-retry]');
      const update = () => { message.textContent = syncError; retry.hidden = !syncError; };
      update();
      window.addEventListener('lc100-sync', update);
      retry.onclick = openAccountDrawer;
      const logout = panel.querySelector('[data-logout]');
      logout.onclick = async () => {
        logout.disabled = true;
        try { await changeAccount('logout'); }
        catch (error) { message.textContent = error.message; logout.disabled = false; }
      };
      return () => window.removeEventListener('lc100-sync', update);
    },
  });
}

export async function openAccountDrawer() {
  if (!accountsAvailable) return;
  if (!user) return showLogin();
  if (await refreshRecords()) showRecords();
}
