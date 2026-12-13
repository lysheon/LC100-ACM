// 共享顶栏：桌面端单行、手机端 (<640px) 自动双行，内置 ⌘K 搜索、主题切换与本地备份入口

import { accountsAvailable, syncError, user, getLearningState, getMistakes, getThemePref, setThemePref } from '../account.js';
import { isReviewDue } from '../review.js';
import { openCmdK } from '../components/cmdk.js';
import { openDataBackupDrawer } from '../components/drawer.js';

const SUN_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const MOON_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
const SEARCH_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
const BACKUP_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
const USER_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
const GITHUB_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function accountBtnInner() {
  if (!user) return `${USER_SVG}<span>登录</span>`;
  const initial = escapeHtml((user.name || '?').slice(0, 1).toUpperCase());
  const label = escapeHtml(user.name + (syncError ? ' · 待同步' : ''));
  return `<span class="top-avatar" aria-hidden="true">${initial}</span><span class="top-account-name">${label}</span>`;
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#1a1a1a' : '#fbfcfe';
  if (window.monaco) {
    window.monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs');
  }
  document.querySelectorAll('[data-toggle-theme]').forEach((btn) => {
    const dark = theme === 'dark';
    btn.innerHTML = dark ? SUN_SVG : MOON_SVG;
    btn.title = dark ? '切换到浅色模式' : '切换到深色模式';
    btn.setAttribute('aria-label', btn.title);
  });
}

export function topbarHtml(active) {
  const mistakes = getMistakes();
  const learning = getLearningState();
  const now = Date.now();
  const dueCount = Object.keys(mistakes).filter((id) =>
    isReviewDue(learning.problems[String(id)]?.review, now)
  ).length;
  const current = (name) => (active === name ? ' aria-current="page"' : '');
  const isDark = getThemePref() === 'dark';

  return `
    <div class="topbar-wrap">
      <header class="topbar">
        <a class="brand" href="#/" aria-label="LeetCode Hot100 首页">
          <span class="brand-mark">LC</span>
          <span>LeetCode Hot100</span>
        </a>
        <nav class="nav" aria-label="主导航">
          <a href="#/" class="${active === 'list' ? 'active' : ''}"${current('list')}>题库</a>
          <a href="#/mistakes" class="${active === 'mistakes' ? 'active' : ''}"${current('mistakes')}>
            <span>错题集</span>
            ${dueCount ? `<span class="nav-badge">${dueCount}</span>` : ''}
          </a>
        </nav>
        <div class="topbar-actions">
          <button type="button" class="top-btn cmdk-trigger" data-open-cmdk aria-label="全局搜索 (⌘K)">
            ${SEARCH_SVG}
            <span class="cmdk-label">搜索</span>
            <span class="kbd-pill">⌘K</span>
          </button>
          <a class="top-btn icon-only" href="https://github.com/lysheon/LC100-ACM" target="_blank" rel="noopener noreferrer" title="GitHub 仓库" aria-label="GitHub 仓库">
            ${GITHUB_SVG}
          </a>
          <button type="button" class="top-btn icon-only" data-toggle-theme title="${isDark ? '切换到浅色模式' : '切换到深色模式'}" aria-label="${isDark ? '切换到浅色模式' : '切换到深色模式'}">
            ${isDark ? SUN_SVG : MOON_SVG}
          </button>
          ${!accountsAvailable || user ? `<button type="button" class="top-btn icon-only" data-open-backup title="本地数据导出与导入" aria-label="本地数据备份">
            ${BACKUP_SVG}
          </button>` : ''}
          ${accountsAvailable ? `<button type="button" class="top-btn account-trigger${active === 'profile' ? ' active' : ''}" data-open-account title="${escapeHtml(user ? user.name + '的个人看板' : '登录或注册')}" aria-label="${escapeHtml(user ? user.name + '的个人看板' : '登录或注册')}">${accountBtnInner()}</button>` : `<a class="top-btn${active === 'profile' ? ' active' : ''}" href="#/profile">看板</a>`}
        </div>
      </header>
    </div>`;
}

export function bindTopbar(container) {
  if (document.documentElement.dataset.theme !== getThemePref()) applyTheme(getThemePref());
  const updateAccount = () => {
    const account = container.querySelector('[data-open-account]');
    if (!account) return;
    account.innerHTML = accountBtnInner();
    account.title = user ? user.name + '的个人看板' : '登录或注册';
    account.setAttribute('aria-label', account.title);
  };
  updateAccount();
  window.addEventListener('lc100-sync', updateAccount);
  const onClick = (e) => {
    if (e.target.closest('[data-open-account]')) {
      if (!user) {
        const cur = location.hash && location.hash.startsWith('#/') && !location.hash.startsWith('#/login') ? location.hash : '#/';
        location.hash = '#/login?next=' + encodeURIComponent(cur);
      } else {
        location.hash = '#/profile';
      }
      return;
    }
    if (e.target.closest('[data-open-cmdk]')) {
      openCmdK();
      return;
    }
    if (e.target.closest('[data-toggle-theme]')) {
      const next = getThemePref() === 'dark' ? 'light' : 'dark';
      setThemePref(next);
      applyTheme(next);
      return;
    }
    if (e.target.closest('[data-open-backup]')) {
      openDataBackupDrawer();
    }
  };
  container.addEventListener('click', onClick);
  return () => {
    container.removeEventListener('click', onClick);
    window.removeEventListener('lc100-sync', updateAccount);
  };
}
