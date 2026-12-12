// 独立登录 / 注册页面（#/login?next=...）：极简居中卡片，登录后自动跳回目标题目页

import { accountsAvailable, changeAccount, hasLegacyGuestRecords, user } from '../account.js';
import { topbarHtml, bindTopbar } from './topbar.js';

const USER_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
const LOCK_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
const EYE_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';
const ALERT_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';

function sanitizeNext(next) {
  if (typeof next !== 'string') return '#/';
  const trimmed = next.trim();
  if (!trimmed.startsWith('#/') || trimmed.startsWith('#/login')) return '#/';
  return trimmed;
}



export function renderLogin(container, { next = '#/' } = {}) {
  const target = sanitizeNext(next);
  if (!accountsAvailable || user) {
    location.hash = target;
    return () => {};
  }

  const isProblemTarget = /^#\/problem\/\d+$/.test(target);
  const isMistakesTarget = target === '#/mistakes';
  const defaultSub = isProblemTarget
    ? '请先登录账号，登录完成后将自动进入该题开始作答，进度与草稿按账号独立保存。'
    : isMistakesTarget
      ? '请先登录账号，查看和管理你个人的错题集与复习队列。'
      : '登录后即可开始答题，每位用户的刷题进度、草稿与错题集独立保存。';

  container.innerHTML = `
    ${topbarHtml('login')}
    <div class="page-shell login-page">
      <section class="login-card" aria-labelledby="login-heading">
        <div class="login-head">
          <span class="brand-mark login-mark" aria-hidden="true">LC</span>
          <div>
            <h1 id="login-heading" data-login-title>登录 LeetCode Hot100</h1>
            <p class="account-lead" data-login-sub>${defaultSub}</p>
          </div>
        </div>

        <form class="account-form" novalidate>
          <div class="seg account-seg" role="tablist" aria-label="账号操作">
            <button type="button" role="tab" data-auth-tab="login" aria-selected="true" class="active">登录</button>
            <button type="button" role="tab" data-auth-tab="register" aria-selected="false">创建账号</button>
          </div>

          <div class="account-field">
            <label for="login-username">用户名</label>
            <div class="account-input-wrap">
              <span class="account-input-icon">${USER_SVG}</span>
              <input id="login-username" name="username" autocomplete="username" maxlength="32" placeholder="输入用户名" required>
            </div>
            <span class="account-hint" data-user-hint hidden>支持 2–32 位字母、汉字、数字、_ 或 -</span>
          </div>

          <div class="account-field">
            <label for="login-password">密码</label>
            <div class="account-input-wrap">
              <span class="account-input-icon">${LOCK_SVG}</span>
              <input id="login-password" name="password" type="password" autocomplete="current-password" maxlength="128" placeholder="输入密码" required>
              <button type="button" class="account-eye" data-toggle-pwd aria-label="显示密码" title="显示密码">${EYE_SVG}</button>
            </div>
            <span class="account-hint" data-pwd-hint hidden>至少 8 个字符（最长 128 位）</span>
          </div>

          <label class="account-copy-card" hidden>
            <input type="checkbox" name="copyGuest" checked>
            <span>
              <strong>迁移本机旧游客记录到新账号</strong>
              <small>包含此前浏览器里的已做题目、错题本与代码草稿</small>
            </span>
          </label>

          <div class="account-alert" role="status" hidden>
            ${ALERT_SVG}
            <span data-alert-text></span>
          </div>

          <button type="submit" class="btn primary account-submit">登录并继续</button>
        </form>

        <div class="login-foot">
          <a href="#/" class="login-back">← 返回题库浏览</a>
        </div>
      </section>
    </div>
  `;

  const unbindTopbar = bindTopbar(container);
  let path = 'login';
  const form = container.querySelector('form');
  const { username, password, copyGuest } = form.elements;
  const submit = form.querySelector('[type=submit]');
  const alertBox = form.querySelector('.account-alert');
  const alertText = form.querySelector('[data-alert-text]');
  const titleEl = container.querySelector('[data-login-title]');
  const subEl = container.querySelector('[data-login-sub]');
  const userHint = form.querySelector('[data-user-hint]');
  const pwdHint = form.querySelector('[data-pwd-hint]');
  const copyCard = form.querySelector('.account-copy-card');
  const eyeBtn = form.querySelector('[data-toggle-pwd]');
  const hasRecords = hasLegacyGuestRecords();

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
      titleEl.textContent = register ? '创建刷题账号' : '登录 LeetCode Hot100';
      subEl.textContent = register
        ? '每位用户的答题记录、代码草稿与错题本完全独立保存。'
        : defaultSub;
      submit.textContent = register ? '创建并进入' : '登录并继续';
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
      await changeAccount(path, { username: name, password: pwd }, copyGuest.checked, target);
    } catch (error) {
      setError(error.message || '操作失败，请重试');
      submit.disabled = false;
      submit.textContent = path === 'register' ? '创建并进入' : '登录并继续';
    }
  });

  username.focus();
  return () => unbindTopbar();
}
