import { mountDirectory } from '../../components/directory.js';
import { LIST_QUEUE_KEY, problemNavigation } from '../home/problem-list.js';
import { problems } from '../../../../problems/index.js';
import { sessionKey, getListFilters, getListView } from '../../services/account.js';
import { ARROW_LEFT_SVG } from './icons.js';
import { escapeHtml } from './format.js';

export function mountNavigation(workspace) {
  const { problem, session, $ } = workspace;
  let listQueue;
  try {
    listQueue = JSON.parse(sessionStorage.getItem(sessionKey(LIST_QUEUE_KEY)));
  } catch {}
  const reviewIds = session.routeAtMount.endsWith('?review=1') ? readQueue('hot100_review_queue') : null;
  const navigation = problemNavigation(
    problems,
    problem.id,
    getListView(),
    getListFilters().company,
    listQueue,
    reviewIds,
  );
  const problemHref = id => '#/problem/' + id + (navigation.review ? '?review=1' : '');
  const directory = mountDirectory(problem.id, $('.dir-tab'), navigation);

  // ---------- 复习闭环 ----------

  function readQueue(key) {
    try {
      const raw = sessionStorage.getItem(sessionKey(key));
      const list = raw ? JSON.parse(raw) : null;
      return Array.isArray(list) ? list.map(Number).filter(Number.isFinite) : null;
    } catch {
      return null;
    }
  }

  // 上一题 / 下一题
  const { prev, next } = navigation;
  const navItem = (item, direction) => {
    const title = item ? `${direction} · ${item.id}. ${escapeHtml(item.title)}` : direction;
    const arrow = direction === '上一题' ? 'prev' : 'next';
    return item
      ? `<a class="nav-${arrow}" href="${problemHref(item.id)}" aria-label="${title}" title="${title}">${ARROW_LEFT_SVG}</a>`
      : `<span class="nav-${arrow}" aria-hidden="true">${ARROW_LEFT_SVG}</span>`;
  };
  $('#pnav').innerHTML = navItem(prev, '上一题') + navItem(next, '下一题');

  function dispose() {
    directory.dispose();
  }

  return { navigation, problemHref, prev, next, dispose };
}
