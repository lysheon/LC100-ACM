// 应用入口：hash 路由 + 全局 ⌘K 命令面板（无 AI 功能、极简浅色风格）

import { accountsAvailable, initAccounts, user } from './account.js';
import { articles, loadArticle } from '../knowledge/index.js';
import { loadProblem, problems } from '../problems/index.js';
import { initCmdK } from './components/cmdk.js';
import { closeDrawer } from './components/drawer.js';

const app = document.getElementById('app');
let cleanup = null;
let routeSequence = 0;


function disposeCurrentView() {
  closeDrawer();
  const dispose = cleanup;
  cleanup = null;
  if (dispose) {
    try {
      dispose();
    } catch (error) {
      console.error('页面清理失败', error);
    }
  }
  app.classList.remove('app-wide');
}

const BASE_TITLE = 'LeetCode Hot100';

function renderMessage(title, message, retry = false) {
  app.innerHTML = `
    <div class="page-shell">
      <div class="empty-tip" style="margin-top:64px">
        <h2 style="margin:0;color:var(--text-primary)"></h2>
        <p style="margin-top:8px"></p>
        ${retry ? '<button class="btn primary" type="button" style="margin-top:16px">重试</button>' : ''}
      </div>
    </div>`;
  app.querySelector('h2').textContent = title;
  app.querySelector('p').textContent = message;
  if (retry) app.querySelector('button').addEventListener('click', route);
}

function finishRoute(sequence, title) {
  if (sequence !== routeSequence) return false;
  document.title = title;
  const focusTarget = app.querySelector('h1, h2') || app;
  if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
  focusTarget.focus({ preventScroll: true });
  return true;
}

function commitMessage(sequence, documentTitle, title, message, retry = false) {
  if (sequence !== routeSequence) return;
  renderMessage(title, message, retry);
  finishRoute(sequence, documentTitle);
}

function commitView(sequence, title, render) {
  if (sequence !== routeSequence) return;
  const dispose = render();
  if (sequence !== routeSequence) {
    if (typeof dispose === 'function') dispose();
    return;
  }
  cleanup = typeof dispose === 'function' ? dispose : null;
  finishRoute(sequence, title);
}

async function route() {
  const sequence = ++routeSequence;
  disposeCurrentView();
  renderMessage('加载中…', '正在准备页面内容');

  const hash = location.hash || '#/';
  const [routePath, queryString = ''] = hash.split('?');
  try {
    if (routePath === '#/login') {
      const params = new URLSearchParams(queryString);
      const next = params.get('next') || '#/';
      const { renderLogin } = await import('./views/login.js');
      commitView(sequence, `登录 · ${BASE_TITLE}`, () => renderLogin(app, { next }));
      return;
    }
    if (routePath === '#/') {
      const { renderList } = await import('./views/list.js');
      commitView(sequence, `题库 · ${BASE_TITLE}`, () => renderList(app));
      return;
    }
    if (routePath === '#/profile') {
      if (accountsAvailable && !user) {
        location.replace('#/login?next=' + encodeURIComponent('#/profile'));
        return;
      }
      const { renderProfile } = await import('./views/profile.js');
      commitView(sequence, `个人看板 · ${BASE_TITLE}`, () => renderProfile(app));
      return;
    }
    if (routePath === '#/mistakes') {
      if (accountsAvailable && !user) {
        location.replace('#/login?next=' + encodeURIComponent('#/mistakes'));
        return;
      }
      const { renderMistakes } = await import('./views/mistakes.js');
      commitView(sequence, `错题集 · ${BASE_TITLE}`, () => renderMistakes(app));
      return;
    }
    if (routePath === '#/knowledge') {
      const { renderKnowledge } = await import('./views/knowledge.js');
      commitView(sequence, `知识补充 · ${BASE_TITLE}`, () => renderKnowledge(app));
      return;
    }

    const knowledgeMatch = routePath.match(/^#\/knowledge\/([a-z0-9-]+)$/);
    if (knowledgeMatch) {
      const slug = knowledgeMatch[1];
      if (!articles.some((article) => article.slug === slug)) {
        commitMessage(sequence, `页面未找到 · ${BASE_TITLE}`, '404', '没有找到这篇知识文章');
        return;
      }
      const [{ renderKnowledgeDetail }, article] = await Promise.all([
        import('./views/knowledgeDetail.js'),
        loadArticle(slug),
      ]);
      commitView(sequence, `${article.title} · ${BASE_TITLE}`, () => renderKnowledgeDetail(app, article));
      return;
    }

    const problemMatch = routePath.match(/^#\/problem\/(\d+)$/);
    if (problemMatch) {
      const id = Number(problemMatch[1]);
      if (!problems.some((problem) => problem.id === id)) {
        commitMessage(sequence, `页面未找到 · ${BASE_TITLE}`, '404', '没有找到这道题目');
        return;
      }
      if (accountsAvailable && !user) {
        location.replace('#/login?next=' + encodeURIComponent(routePath));
        return;
      }
      const [{ renderProblem }, problem] = await Promise.all([
        import('./views/problem.js'),
        loadProblem(id),
      ]);
      commitView(sequence, `${problem.id}. ${problem.title} · ${BASE_TITLE}`, () => renderProblem(app, problem));
      return;
    }

    commitMessage(sequence, `页面未找到 · ${BASE_TITLE}`, '404', '没有找到这个页面');
  } catch (error) {
    if (sequence !== routeSequence) return;
    console.error('页面加载失败', error);
    const detail = error instanceof Error ? error.message : String(error);
    commitMessage(sequence, `加载失败 · ${BASE_TITLE}`, '加载失败', detail || '请稍后重试', true);
  }
}

try {
  await initAccounts();
  initCmdK();
  window.addEventListener('hashchange', route);
  route();
} catch (error) {
  renderMessage('账号服务暂时不可用', error.message);
  const retry = document.createElement('button');
  retry.className = 'btn primary';
  retry.textContent = '重新加载';
  retry.onclick = () => location.reload();
  app.querySelector('.empty-tip').append(retry);
}
