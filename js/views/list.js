// 题库列表页：极简 Hero + 今日推荐 + 对称筛选栏 + 分组/平铺列表 + 右侧 Drawer 速览

import { problems, allTags } from '../../problems/index.js';
import {
  getProgress,
  getLearningState,
  problemStatus,
  isMistake,
  getListView,
  setListView,
  getCollapsedGroups,
  setCollapsedGroups,
  getListFilters,
  setListFilters,
} from '../store.js';
import { recommendTodayDetailed, RECOMMEND_REASONS } from '../recommend.js';
import { isReviewDue } from '../review.js';
import { topbarHtml, bindTopbar } from './topbar.js';
import { openProblemPreviewDrawer } from '../components/drawer.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };
const DIFF_ORDER = ['easy', 'medium', 'hard'];
const DIFF_RANK = { easy: 0, medium: 1, hard: 2 };
const VIEWS = [
  ['diff', '按难度分组'],
  ['tags', '按专题分组'],
  ['flat', '平铺列表'],
];

const CATEGORY_PRIORITY = [
  '单调栈', '单调队列', '滑动窗口', '链表', '堆（优先队列）', '双指针',
  '前缀和', '贪心', '回溯', '动态规划', '字典树', '设计',
  '二分查找', '记忆化搜索', '拓扑排序', '位运算', '二叉搜索树', '二叉树',
  '树', '图', '深度优先搜索', '广度优先搜索', '哈希表', '双向链表',
  '栈', '队列', '数据流', '矩阵', '数学', '字符串',
  '模拟', '排序', '计数', '分治', '归并排序', '快速选择',
  '桶排序', '组合数学', '并查集', '递归', '数组',
];
const CATEGORY_RANK = new Map(CATEGORY_PRIORITY.map((t, i) => [t, i]));

const TOPIC_ORDER = [
  '数学', '模拟', '数组', '哈希表', '前缀和', '计数', '字符串',
  '双指针', '滑动窗口',
  '链表', '双向链表', '递归',
  '栈', '队列', '单调栈', '单调队列',
  '树', '二叉树', '二叉搜索树', '深度优先搜索', '广度优先搜索',
  '图', '并查集', '拓扑排序', '矩阵',
  '二分查找', '回溯', '动态规划', '记忆化搜索',
  '堆（优先队列）', '贪心', '排序', '设计',
  '位运算', '字典树', '分治', '归并排序', '快速选择', '桶排序', '组合数学', '数据流',
];
const TOPIC_RANK = new Map(TOPIC_ORDER.map((t, i) => [t, i]));
export { TOPIC_ORDER, TOPIC_RANK };

export function primaryCategory(p) {
  let best = p.tags[0] || '其他';
  let bestRank = CATEGORY_RANK.get(best) ?? CATEGORY_PRIORITY.length;
  for (const t of p.tags) {
    const rank = CATEGORY_RANK.get(t) ?? CATEGORY_PRIORITY.length;
    if (rank < bestRank) {
      best = t;
      bestRank = rank;
    }
  }
  return best;
}

const STATUS_FILTERS = [
  ['', '全部状态'],
  ['none', '未开始'],
  ['attempted', '已尝试'],
  ['solved', '已通过'],
  ['mistake', '错题'],
  ['review', '待复习'],
];

const LIST_QUEUE_KEY = 'hot100_list_queue';
const LIST_SCROLL_KEY = 'hot100_list_scroll_y';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderList(container) {
  const savedFilters = getListFilters();
  const state = {
    q: savedFilters.q,
    diff: DIFF_ORDER.includes(savedFilters.diff) ? savedFilters.diff : '',
    tag: allTags.includes(savedFilters.tag) ? savedFilters.tag : '',
    status: STATUS_FILTERS.some(([v]) => v === savedFilters.status) ? savedFilters.status : '',
    view: getListView(),
  };
  const collapsed = new Set(getCollapsedGroups());

  const progress = getProgress();
  const learning = getLearningState();
  const now = Date.now();
  const total = problems.length;
  const solvedCount = problems.filter((p) => problemStatus(p.id) === 'solved').length;
  const pct = total ? Math.round((solvedCount / total) * 100) : 0;

  const problemById = new Map(problems.map((p) => [String(p.id), p]));
  const isNewUser = Object.keys(learning.problems).length === 0;
  const todayItems = isNewUser
    ? [...problems]
        .sort((a, b) => DIFF_ORDER.indexOf(a.difficulty) - DIFF_ORDER.indexOf(b.difficulty) || a.id - b.id)
        .slice(0, 3)
        .map((p) => ({ p, reason: 'new' }))
    : recommendTodayDetailed(problems.map((p) => p.id), learning, { at: now, limit: 3 })
        .map(({ id, reason }) => ({ p: problemById.get(String(id)), reason }))
        .filter((item) => item.p);

  function statusIcon(id) {
    const st = problemStatus(id);
    if (st === 'solved') return '<span class="solved" aria-label="已通过" title="已通过">✓</span>';
    if (st === 'attempted') return '<span class="attempted" aria-label="已尝试" title="已尝试">◐</span>';
    return '<span aria-label="未开始">—</span>';
  }

  function modeBadges(id) {
    const p = progress[id] || {};
    const learned = learning.problems[String(id)];
    const coreDone = p.core && p.core.solved;
    const acmDone = p.acm && p.acm.solved;
    const review = isReviewDue(learned?.review, now)
      ? '<span class="mode-badge due">待复习</span>'
      : '';
    return `<div class="mode-badges">
      ${review}
      <span class="mode-badge ${coreDone ? 'done' : ''}">核心</span>
      <span class="mode-badge ${acmDone ? 'done' : ''}">ACM</span>
    </div>`;
  }

  function rowHtml(p, reason = '') {
    const reasonBadge = RECOMMEND_REASONS[reason]
      ? `<span class="rec-reason">${RECOMMEND_REASONS[reason]}</span>`
      : '';
    return `
      <div class="plist-row" data-pid="${p.id}">
        <div class="status">${statusIcon(p.id)}</div>
        <div class="pid">${p.id}</div>
        <div class="ptitle"><a href="#/problem/${p.id}">${escapeHtml(p.title)}</a>${reasonBadge}</div>
        ${modeBadges(p.id)}
        <div class="row-tags">${p.tags.slice(0, 2).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
        <div style="display:inline-flex;align-items:center;gap:6px;justify-self:end">
          <span class="diff ${p.difficulty}">${DIFF_LABEL[p.difficulty]}</span>
          <button type="button" class="row-peek" data-peek="${p.id}" aria-label="速览 ${escapeHtml(p.title)}">速览</button>
        </div>
      </div>`;
  }

  container.innerHTML = `
    ${topbarHtml('list')}
    <section class="hero-band">
      <div class="hero-inner">
        <div class="hero-copy">
          <h1 class="hero-title">LeetCode <span class="accent-grad">Hot 100</span></h1>
          <p class="hero-sub">专注高频算法题的极简本地刷题空间，支持核心代码与 ACM 双模式判题。</p>
        </div>
        <div class="hero-actions">
          <div class="progress-pill" aria-label="完成进度">
            <span>进度 <strong>${solvedCount} / ${total}</strong></span>
            <div class="mini-bar"><div style="width:${pct}%"></div></div>
          </div>
          <button type="button" class="btn primary" id="random-btn">随机一题</button>
        </div>
      </div>
    </section>

    <div class="page-shell">
      <div class="section-stack">
        <section class="card" id="today-section" aria-labelledby="today-title">
          <div class="card-head">
            <div class="card-title-group">
              <h2 class="card-title" id="today-title">今日推荐</h2>
              <p class="card-subtitle">按当前掌握度与复习节奏自动挑出 3 道优先题</p>
            </div>
            <span class="pgroup-count">${todayItems.length} 题</span>
          </div>
          <div class="pgroup-body">
            ${todayItems.length ? todayItems.map(({ p, reason }) => rowHtml(p, reason)).join('') : '<div class="empty-tip">暂无可推荐题目</div>'}
          </div>
        </section>

        <div class="filter-bar" role="search" aria-label="题目筛选">
          <div class="search-field">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="search" id="f-q" aria-label="搜索题目" placeholder="筛选编号、题名或 slug" value="${escapeHtml(state.q)}">
          </div>
          <div class="filter-selects">
            <select id="f-diff" aria-label="按难度筛选">
              <option value="">全部难度</option>
              ${DIFF_ORDER.map((d) => `<option value="${d}">${DIFF_LABEL[d]}</option>`).join('')}
            </select>
            <select id="f-tag" aria-label="按标签筛选">
              <option value="">全部标签</option>
              ${allTags.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')}
            </select>
            <select id="f-status" aria-label="按状态筛选">
              ${STATUS_FILTERS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}
            </select>
            <select id="f-view" aria-label="切换列表视图">
              ${VIEWS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}
            </select>
          </div>
          <button type="button" class="tool-btn" id="toggle-groups" aria-expanded="true">全部折叠</button>
        </div>

        <div id="plist-wrap" class="section-stack" style="padding-top:0;gap:14px"></div>
      </div>
    </div>
  `;

  const unbindTopbar = bindTopbar(container);
  const wrapEl = container.querySelector('#plist-wrap');
  const diffSel = container.querySelector('#f-diff');
  const tagSel = container.querySelector('#f-tag');
  const statusSel = container.querySelector('#f-status');
  const viewSel = container.querySelector('#f-view');
  const toggleBtn = container.querySelector('#toggle-groups');

  diffSel.value = state.diff;
  tagSel.value = state.tag;
  statusSel.value = state.status;
  viewSel.value = state.view;

  function match(p) {
    const q = state.q.trim().toLowerCase();
    if (state.diff && p.difficulty !== state.diff) return false;
    if (state.tag && !p.tags.includes(state.tag)) return false;
    if (state.status === 'mistake') {
      if (!isMistake(p.id)) return false;
    } else if (state.status === 'review') {
      if (!isReviewDue(learning.problems[String(p.id)]?.review, now)) return false;
    } else if (state.status && problemStatus(p.id) !== state.status) {
      return false;
    }
    if (q && !(`${p.id}`.includes(q) || p.title.toLowerCase().includes(q) || p.slug.includes(q))) return false;
    return true;
  }

  function writeListQueue() {
    try {
      sessionStorage.setItem(LIST_QUEUE_KEY, JSON.stringify(problems.filter(match).map((p) => p.id)));
    } catch {
      // ignore
    }
  }

  function persistFilters() {
    setListFilters({ q: state.q, diff: state.diff, tag: state.tag, status: state.status });
  }

  function isGroupCollapsed(key) {
    return state.view === 'diff' ? !collapsed.has(key) : collapsed.has(key);
  }

  function groupHtml(key, label, list) {
    const solved = list.filter((p) => problemStatus(p.id) === 'solved').length;
    const isCollapsed = isGroupCollapsed(key);
    const diffText = key.startsWith('diff:')
      ? ''
      : (() => {
          const diffCount = { easy: 0, medium: 0, hard: 0 };
          for (const p of list) diffCount[p.difficulty] += 1;
          return DIFF_ORDER.filter((d) => diffCount[d])
            .map((d) => `${DIFF_LABEL[d]} ${diffCount[d]}`)
            .join(' · ');
        })();
    return `
      <div class="pgroup" data-group="${escapeHtml(key)}">
        <button type="button" class="pgroup-head" aria-expanded="${!isCollapsed}">
          <span class="pgroup-arrow" aria-hidden="true">${isCollapsed ? '▸' : '▾'}</span>
          <span class="pgroup-name">${escapeHtml(label)}</span>
          ${diffText ? `<span class="pgroup-diff">${diffText}</span>` : ''}
          <span class="pgroup-count">${solved}/${list.length}</span>
        </button>
        <div class="pgroup-body" ${isCollapsed ? 'hidden' : ''}>
          ${list.map((p) => rowHtml(p)).join('')}
        </div>
      </div>`;
  }

  let lastGroupKeys = [];

  function syncToggleGroupsBtn() {
    toggleBtn.hidden = state.view === 'flat';
    if (state.view === 'flat') return;
    const allCollapsed = lastGroupKeys.length > 0 && lastGroupKeys.every((k) => isGroupCollapsed(k));
    toggleBtn.textContent = allCollapsed ? '全部展开' : '全部折叠';
    toggleBtn.setAttribute('aria-expanded', String(!allCollapsed));
  }

  function renderRows() {
    const rows = problems.filter(match);
    if (state.view === 'flat') {
      wrapEl.innerHTML = `<div class="plist">${
        rows.length ? rows.map((p) => rowHtml(p)).join('') : '<div class="empty-tip">没有匹配的题目</div>'
      }</div>`;
      lastGroupKeys = [];
      syncToggleGroupsBtn();
      return;
    }

    let groups;
    if (state.view === 'diff') {
      groups = DIFF_ORDER
        .map((d) => [`diff:${d}`, DIFF_LABEL[d], rows.filter((p) => p.difficulty === d)])
        .filter(([, , list]) => list.length);
    } else {
      const map = new Map();
      for (const p of rows) {
        const cat = primaryCategory(p);
        if (!map.has(cat)) map.set(cat, []);
        map.get(cat).push(p);
      }
      groups = [...map.entries()]
        .map(([t, list]) => [
          `tag:${t}`,
          t,
          list.sort((x, y) => DIFF_RANK[x.difficulty] - DIFF_RANK[y.difficulty] || x.id - y.id),
        ])
        .sort(
          (a, b) =>
            (TOPIC_RANK.get(a[1]) ?? TOPIC_ORDER.length) - (TOPIC_RANK.get(b[1]) ?? TOPIC_ORDER.length)
        );
    }

    wrapEl.innerHTML = groups.length
      ? groups.map(([key, label, list]) => groupHtml(key, label, list)).join('')
      : '<div class="plist"><div class="empty-tip">没有匹配的题目</div></div>';

    wrapEl.querySelectorAll('.pgroup-head').forEach((btn) =>
      btn.addEventListener('click', () => {
        const key = btn.closest('.pgroup').dataset.group;
        if (collapsed.has(key)) collapsed.delete(key);
        else collapsed.add(key);
        setCollapsedGroups([...collapsed]);
        renderRows();
      })
    );

    lastGroupKeys = groups.map(([key]) => key);
    syncToggleGroupsBtn();
  }

  container.querySelector('#f-q').addEventListener('input', (e) => {
    state.q = e.target.value;
    persistFilters();
    renderRows();
  });
  diffSel.addEventListener('change', (e) => {
    state.diff = e.target.value;
    persistFilters();
    renderRows();
  });
  tagSel.addEventListener('change', (e) => {
    state.tag = e.target.value;
    persistFilters();
    renderRows();
  });
  statusSel.addEventListener('change', (e) => {
    state.status = e.target.value;
    persistFilters();
    renderRows();
  });
  viewSel.addEventListener('change', (e) => {
    state.view = e.target.value;
    setListView(state.view);
    renderRows();
  });

  container.querySelector('#random-btn').addEventListener('click', () => {
    const rows = problems.filter(match);
    const pool = rows.filter((p) => problemStatus(p.id) !== 'solved');
    const finalPool = pool.length ? pool : rows.length ? rows : problems;
    const pick = finalPool[Math.floor(Math.random() * finalPool.length)];
    writeListQueue();
    location.hash = `#/problem/${pick.id}`;
  });

  toggleBtn.addEventListener('click', () => {
    const allCollapsed = lastGroupKeys.length > 0 && lastGroupKeys.every((k) => isGroupCollapsed(k));
    if (allCollapsed) {
      lastGroupKeys.forEach((k) => (state.view === 'diff' ? collapsed.add(k) : collapsed.delete(k)));
    } else {
      lastGroupKeys.forEach((k) => (state.view === 'diff' ? collapsed.delete(k) : collapsed.add(k)));
    }
    setCollapsedGroups([...collapsed]);
    renderRows();
  });

  const handleRowInteraction = (e) => {
    const peekBtn = e.target.closest('[data-peek]');
    if (peekBtn) {
      e.stopPropagation();
      openProblemPreviewDrawer(Number(peekBtn.dataset.peek));
      return;
    }
    if (e.target.closest('button')) return;
    const row = e.target.closest('.plist-row');
    if (!row) return;
    writeListQueue();
    if (e.target.closest('a')) return;
    location.hash = `#/problem/${row.dataset.pid}`;
  };

  container.querySelector('#today-section').addEventListener('click', handleRowInteraction);
  wrapEl.addEventListener('click', handleRowInteraction);

  renderRows();

  try {
    const scrollY = Number(sessionStorage.getItem(LIST_SCROLL_KEY));
    sessionStorage.removeItem(LIST_SCROLL_KEY);
    if (Number.isFinite(scrollY) && scrollY > 0) window.scrollTo(0, scrollY);
  } catch {
    // ignore
  }

  return () => {
    unbindTopbar();
    try {
      sessionStorage.setItem(LIST_SCROLL_KEY, String(window.scrollY || 0));
    } catch {
      // ignore
    }
  };
}
