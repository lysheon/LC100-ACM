// 题库列表页：参考力扣 Hot 100 官方 17 章节索引榜单 + 右侧吸顶目录 + 显示标签开关 + 速览抽屉

import { sessionKey } from '../account.js';
import { problems, allTags } from '../../problems/index.js';
import {
  getProgress,
  getLearningState,
  problemStatus,
  getMistakes,
  getListView,
  setListView,
  getCollapsedGroups,
  setCollapsedGroups,
  getListFilters,
  setListFilters,
} from '../account.js';
import { STUDY_PLAN_SECTIONS, getShowTags, setShowTags } from '../studyplan.js';
import { recommendTodayDetailed, RECOMMEND_REASONS } from '../recommend.js';
import { isReviewDue } from '../review.js';
import { topbarHtml, bindTopbar } from './topbar.js';
import { openProblemPreviewDrawer } from '../components/drawer.js';
import { enhanceSelects } from '../components/select.js';
import { rankings, updated } from '../codetop-data.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };
const DIFF_ORDER = ['easy', 'medium', 'hard'];
const DIFF_RANK = { easy: 0, medium: 1, hard: 2 };
const VIEWS = [
  ['plan', '官方榜单'],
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

export function codeTopRows(list, company) {
  const { frequency } = rankings[Object.hasOwn(rankings, company) ? company : '0'];
  return list.filter(p => Object.hasOwn(frequency, p.id))
    .map(p => ({ ...p, frequency: frequency[p.id] }))
    .sort((a, b) => b.frequency - a.frequency || a.id - b.id);
}

export function renderList(container) {
  const savedFilters = getListFilters();
  const state = {
    q: savedFilters.q,
    diff: DIFF_ORDER.includes(savedFilters.diff) ? savedFilters.diff : '',
    tag: allTags.includes(savedFilters.tag) ? savedFilters.tag : '',
    status: STATUS_FILTERS.some(([v]) => v === savedFilters.status) ? savedFilters.status : '',
    view: getListView(),
    company: Object.hasOwn(rankings, savedFilters.company) ? savedFilters.company : '0',
    showTags: getShowTags(),
  };
  const collapsed = new Set(getCollapsedGroups());

  let progress = getProgress();
  let mistakes;
  const learning = getLearningState();
  const now = Date.now();
  const total = problems.length;
  const solvedCount = problems.filter((p) => problemStatus(p.id, progress) === 'solved').length;
  const pct = total ? Math.round((solvedCount / total) * 100) : 0;

  const diffStats = DIFF_ORDER.map((d) => {
    const list = problems.filter((p) => p.difficulty === d);
    const solved = list.filter((p) => problemStatus(p.id, progress) === 'solved').length;
    return { d, label: DIFF_LABEL[d], solved, total: list.length };
  });

  const problemById = new Map(problems.map((p) => [p.id, p]));
  const problemByStrId = new Map(problems.map((p) => [String(p.id), p]));
  const isNewUser = Object.keys(learning.problems).length === 0;
  const todayItems = isNewUser
    ? STUDY_PLAN_SECTIONS[0].problemIds
        .slice(0, 3)
        .map((id) => ({ p: problemById.get(id), reason: 'new' }))
        .filter((item) => item.p)
    : recommendTodayDetailed(problems.map((p) => p.id), learning, { at: now, limit: 3 })
        .map(({ id, reason }) => ({ p: problemByStrId.get(String(id)), reason }))
        .filter((item) => item.p);

  function statusIcon(id) {
    const st = problemStatus(id, progress);
    if (st === 'solved') {
      return '<span class="status-icon solved" aria-label="已通过" title="已通过"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="rgba(16,185,129,0.12)" stroke="currentColor" stroke-width="1.6"/><path d="m8.5 12.5 2.3 2.3 4.7-5"/></svg></span>';
    }
    if (st === 'attempted') {
      return '<span class="status-icon attempted" aria-label="已尝试" title="已尝试"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9" stroke-dasharray="28 10"/></svg></span>';
    }
    return '<span class="status-icon" aria-label="未开始" title="未开始"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/></svg></span>';
  }

  function rowHtml(p, reason = '') {
    const reasonBadge = RECOMMEND_REASONS[reason]
      ? `<span class="rec-reason">${RECOMMEND_REASONS[reason]}</span>`
      : '';
    return `
      <div class="plist-row${p.frequency ? ' codetop-row' : ''}" data-pid="${p.id}">
        <div class="status">${statusIcon(p.id)}</div>
        <div class="pid">${p.id}</div>
        <div class="ptitle"><a href="#/problem/${p.id}">${escapeHtml(p.title)}</a>${reasonBadge}</div>
        <div class="row-tags">${p.tags.slice(0, 2).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
        <div class="row-end">
          ${p.frequency ? `<span class="codetop-frequency tabular">频度 <strong>${p.frequency}</strong></span>` : ''}
          <button type="button" class="row-peek" data-peek="${p.id}" aria-label="速览 ${escapeHtml(p.title)}">速览</button>
          <span class="diff ${p.difficulty}">${DIFF_LABEL[p.difficulty]}</span>
        </div>
      </div>`;
  }

  container.innerHTML = `
    ${topbarHtml('list')}
    <section class="hero-band">
      <div class="hero-inner">
        <div class="hero-copy">
          <h1 class="hero-title">LeetCode <span class="accent-grad">Hot100</span></h1>
        </div>
        <div class="seg" id="list-source" role="group" aria-label="题单排序">
          <button type="button" data-source="study">Hot100</button>
          <button type="button" data-source="codetop">CodeTop 高频</button>
        </div>
        <div class="hero-actions">
          <div class="progress-pill" aria-label="完成进度">
            <span>已通过 <strong>${solvedCount} / ${total}</strong></span>
            <div class="mini-bar"><div style="width:${pct}%"></div></div>
          </div>
          <button type="button" class="btn primary" id="random-btn">随机一题</button>
        </div>
      </div>
    </section>

    <div class="page-shell${state.showTags ? '' : ' tags-hidden'}" id="list-shell">
      <div class="section-stack">
        <section class="card" id="today-section" aria-labelledby="today-title">
          <div class="card-head">
            <div class="card-title-group">
              <h2 class="card-title" id="today-title">今日推荐</h2>
              <p class="card-subtitle">结合学习进度与复习节奏挑出的优先题目</p>
            </div>
          </div>
          <div class="pgroup-body">
            ${todayItems.length ? todayItems.map(({ p, reason }) => rowHtml(p, reason)).join('') : '<div class="empty-tip">暂无可推荐题目</div>'}
          </div>
        </section>

        <div class="filter-bar" role="search" aria-label="题目筛选">
          <div class="search-field">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="search" id="f-q" aria-label="搜索题目" placeholder="搜索编号或题名" value="${escapeHtml(state.q)}">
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
            <div id="study-views">
              <select id="f-view" aria-label="切换列表视图">
                ${VIEWS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}
              </select>
            </div>
            <div id="company-filter" hidden>
              <select id="f-company" aria-label="按公司筛选">
                ${Object.entries(rankings).map(([id, entry]) =>
                  `<option value="${id}">${escapeHtml(entry.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="filter-actions">
            <button type="button" class="tool-btn" id="reset-filters" hidden>重置</button>
            <button type="button" class="tool-btn" id="toggle-groups" aria-expanded="true">全部折叠</button>
          </div>
        </div>

        <div class="codetop-meta" hidden>
          <span id="frequency-summary" aria-live="polite"></span>
          <a href="https://codetop.cc/home/" target="_blank" rel="noopener noreferrer">CodeTop · ${updated} 快照 ↗</a>
        </div>
        <div class="plan-mobile-index" id="plan-mobile-index" aria-label="榜单章节快速索引"></div>

        <div class="plan-layout" id="plan-layout">
          <div id="plist-wrap" class="section-stack" style="padding-top:0;gap:14px"></div>
          <aside class="plan-rail" id="plan-rail" aria-label="LeetCode Hot100 榜单目录">
            <div class="card rail-card">
              <div class="rail-summary">
                <div class="rail-summary-top">
                  <span class="rail-title">榜单索引</span>
                  <span class="rail-pct tabular">${pct}%</span>
                </div>
                <div class="mini-bar" style="width:100%;height:6px"><div style="width:${pct}%"></div></div>
                <div class="rail-diffs">
                  ${diffStats
                    .map(
                      (s) => `
                    <div class="rail-diff-item">
                      <span class="rail-diff-label ${s.d}">${s.label}</span>
                      <span class="rail-diff-val tabular">${s.solved}/${s.total}</span>
                    </div>`
                    )
                    .join('')}
                </div>
                <label class="rail-toggle">
                  <span>显示标签</span>
                  <input type="checkbox" id="show-tags-toggle"${state.showTags ? ' checked' : ''}>
                  <span class="switch-track" aria-hidden="true"></span>
                </label>
              </div>
              <nav class="rail-nav" id="rail-nav" aria-label="17 专题章节目录"></nav>
            </div>
          </aside>
        </div>
      </div>
    </div>
  `;

  const unbindTopbar = bindTopbar(container);
  const shellEl = container.querySelector('#list-shell');
  const wrapEl = container.querySelector('#plist-wrap');
  const planLayoutEl = container.querySelector('#plan-layout');
  const planRailEl = container.querySelector('#plan-rail');
  const railNavEl = container.querySelector('#rail-nav');
  const mobileIndexEl = container.querySelector('#plan-mobile-index');
  const diffSel = container.querySelector('#f-diff');
  const tagSel = container.querySelector('#f-tag');
  const statusSel = container.querySelector('#f-status');
  const viewSel = container.querySelector('#f-view');
  const companySel = container.querySelector('#f-company');
  const randomBtn = container.querySelector('#random-btn');
  const sourceButtons = container.querySelectorAll('#list-source [data-source]');
  const toggleBtn = container.querySelector('#toggle-groups');
  const resetFiltersBtn = container.querySelector('#reset-filters');
  const showTagsToggle = container.querySelector('#show-tags-toggle');
  let spyObserver = null;

  diffSel.value = state.diff;
  tagSel.value = state.tag;
  statusSel.value = state.status;
  viewSel.value = state.view === 'codetop' ? 'plan' : state.view;
  companySel.value = state.company;
  const cleanupSelects = enhanceSelects(container);

  function match(p) {
    const q = state.q.trim().toLowerCase();
    if (state.diff && p.difficulty !== state.diff) return false;
    if (state.tag && !p.tags.includes(state.tag)) return false;
    if (state.status === 'mistake') {
      if (!mistakes[p.id]) return false;
    } else if (state.status === 'review') {
      if (!isReviewDue(learning.problems[String(p.id)]?.review, now)) return false;
    } else if (state.status && problemStatus(p.id, progress) !== state.status) {
      return false;
    }
    if (q && !(`${p.id}`.includes(q) || p.title.toLowerCase().includes(q) || p.slug.includes(q))) return false;
    return true;
  }

  function orderedFilteredProblems() {
    if (state.view === 'codetop') return codeTopRows(problems.filter(match), state.company);
    if (state.view === 'plan') {
      const list = [];
      for (const sec of STUDY_PLAN_SECTIONS) {
        for (const id of sec.problemIds) {
          const p = problemById.get(id);
          if (p && match(p)) list.push(p);
        }
      }
      return list;
    }
    return problems.filter(match);
  }

  function writeListQueue() {
    try {
      sessionStorage.setItem(sessionKey(LIST_QUEUE_KEY), JSON.stringify(orderedFilteredProblems().map((p) => p.id)));
    } catch {
      // ignore
    }
  }

  function persistFilters() {
    setListFilters({ q: state.q, diff: state.diff, tag: state.tag, status: state.status, company: state.company });
  }

  // diff 视图默认折叠；plan 和 tags 视图默认展开
  function isGroupCollapsed(key) {
    return state.view === 'diff' ? !collapsed.has(key) : collapsed.has(key);
  }

  function groupHtml(key, label, list, chapterIdx = null) {
    const solved = list.filter((p) => problemStatus(p.id, progress) === 'solved').length;
    const groupPct = list.length ? Math.round((solved / list.length) * 100) : 0;
    const isCollapsed = isGroupCollapsed(key);
    const numBadge =
      chapterIdx !== null
        ? `<span class="chapter-num tabular">${String(chapterIdx + 1).padStart(2, '0')}</span>`
        : '';
    const progressEl =
      chapterIdx !== null
        ? `<span class="chapter-bar" aria-hidden="true"><span style="width:${groupPct}%"></span></span>`
        : '';
    return `
      <section class="pgroup" data-group="${escapeHtml(key)}" id="sec-${escapeHtml(key.replace(':', '-'))}">
        <button type="button" class="pgroup-head" aria-expanded="${!isCollapsed}">
          <span class="pgroup-arrow" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>
          ${numBadge}
          <span class="pgroup-name">${escapeHtml(label)}</span>
          <span class="pgroup-meta">
            ${progressEl}
            <span class="pgroup-count">${solved}/${list.length}</span>
          </span>
        </button>
        <div class="pgroup-body" ${isCollapsed ? 'hidden' : ''}>
          ${list.map((p) => rowHtml(p)).join('')}
        </div>
      </section>`;
  }

  let lastGroupKeys = [];

  function syncToggleGroupsBtn() {
    toggleBtn.hidden = state.view === 'flat' || state.view === 'codetop';
    if (toggleBtn.hidden) return;
    const allCollapsed = lastGroupKeys.length > 0 && lastGroupKeys.every((k) => isGroupCollapsed(k));
    toggleBtn.textContent = allCollapsed ? '全部展开' : '全部折叠';
    toggleBtn.setAttribute('aria-expanded', String(!allCollapsed));
  }

  function renderPlanIndices(planGroups) {
    const isPlan = state.view === 'plan';
    planLayoutEl.classList.toggle('has-rail', isPlan);
    planRailEl.hidden = !isPlan;
    mobileIndexEl.hidden = !isPlan || planGroups.length === 0;
    if (!isPlan) return;

    railNavEl.innerHTML = planGroups
      .map(([key, label, list, idx]) => {
        const solved = list.filter((p) => problemStatus(p.id, progress) === 'solved').length;
        const done = list.length > 0 && solved === list.length;
        return `
          <button type="button" class="rail-item${done ? ' done' : ''}" data-jump="${escapeHtml(key)}">
            <span class="rail-num tabular">${String(idx + 1).padStart(2, '0')}</span>
            <span class="rail-label">${escapeHtml(label)}</span>
            <span class="rail-count tabular">${solved}/${list.length}</span>
          </button>`;
      })
      .join('');

    mobileIndexEl.innerHTML = planGroups
      .map(([key, label, list, idx]) => {
        const solved = list.filter((p) => problemStatus(p.id, progress) === 'solved').length;
        return `
          <button type="button" class="mobile-idx-pill" data-jump="${escapeHtml(key)}">
            <span class="tabular">${String(idx + 1).padStart(2, '0')}</span>
            <span>${escapeHtml(label)}</span>
            <span class="mobile-idx-cnt tabular">${solved}/${list.length}</span>
          </button>`;
      })
      .join('');
  }

  function renderRows(currentProgress = getProgress()) {
    progress = currentProgress;
    mistakes = state.status === 'mistake' ? getMistakes() : null;
    const byFrequency = state.view === 'codetop';
    for (const button of sourceButtons) {
      const active = (button.dataset.source === 'codetop') === byFrequency;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    container.querySelector('#study-views').hidden = byFrequency;
    container.querySelector('#company-filter').hidden = !byFrequency;
    container.querySelector('.codetop-meta').hidden = !byFrequency;
    syncResetFiltersBtn();
    if (state.view === 'flat' || byFrequency) {
      const rows = orderedFilteredProblems();
      if (byFrequency) {
        const solved = rows.filter(p => problemStatus(p.id, progress) === 'solved').length;
        container.querySelector('#frequency-summary').textContent =
          `${rankings[state.company].name} · 面试频度从高到低 · 已通过 ${solved} / ${rows.length}`;
      }
      randomBtn.disabled = !rows.length;
      renderPlanIndices([]);
      wrapEl.innerHTML = `<div class="plist">${
        rows.length ? rows.map((p) => rowHtml(p)).join('') : '<div class="empty-tip">没有匹配的题目</div>'
      }</div>`;
      lastGroupKeys = [];
      syncToggleGroupsBtn();
      bindScrollSpy();
      return;
    }

    let groups;
    if (state.view === 'plan') {
      groups = STUDY_PLAN_SECTIONS.map((sec, idx) => [
        `plan:${sec.id}`,
        sec.title,
        sec.problemIds.map((id) => problemById.get(id)).filter((p) => p && match(p)),
        idx,
      ]).filter(([, , list]) => list.length > 0);
      renderPlanIndices(groups);
    } else if (state.view === 'diff') {
      const rows = problems.filter(match);
      renderPlanIndices([]);
      groups = DIFF_ORDER
        .map((d) => [`diff:${d}`, DIFF_LABEL[d], rows.filter((p) => p.difficulty === d), null])
        .filter(([, , list]) => list.length);
    } else {
      const rows = problems.filter(match);
      renderPlanIndices([]);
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
          null,
        ])
        .sort(
          (a, b) =>
            (TOPIC_RANK.get(a[1]) ?? TOPIC_ORDER.length) - (TOPIC_RANK.get(b[1]) ?? TOPIC_ORDER.length)
        );
    }

    wrapEl.innerHTML = groups.length
      ? groups.map(([key, label, list, idx]) => groupHtml(key, label, list, idx)).join('')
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
    randomBtn.disabled = !groups.length;
    syncToggleGroupsBtn();
    bindScrollSpy();
  }

  function syncResetFiltersBtn() {
    const hasFilter = Boolean(state.q.trim() || state.diff || state.tag || state.status);
    const byFrequency = state.view === 'codetop';
    resetFiltersBtn.hidden = !hasFilter && !(byFrequency && state.company !== '0');
    const todaySec = container.querySelector('#today-section');
    if (todaySec) todaySec.hidden = hasFilter || byFrequency;
  }

  function bindScrollSpy() {
    spyObserver?.disconnect();
    spyObserver = null;
    if (state.view !== 'plan' || !('IntersectionObserver' in window)) return;
    const sections = [...wrapEl.querySelectorAll('.pgroup[data-group]')];
    if (!sections.length) return;
    const setActive = (key) => {
      railNavEl.querySelectorAll('.rail-item').forEach((item) => {
        item.classList.toggle('active', item.dataset.jump === key);
      });
    };
    setActive(sections[0].dataset.group);
    spyObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) setActive(visible[0].target.dataset.group);
      },
      { rootMargin: '-76px 0px -65% 0px', threshold: 0 }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  function jumpToGroup(key) {
    if (isGroupCollapsed(key)) {
      if (state.view === 'diff') collapsed.add(key);
      else collapsed.delete(key);
      setCollapsedGroups([...collapsed]);
      renderRows();
    }
    const target = container.querySelector(`#sec-${CSS.escape(key.replace(':', '-'))}`);
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  const onJumpClick = (e) => {
    const btn = e.target.closest('[data-jump]');
    if (btn) jumpToGroup(btn.dataset.jump);
  };
  railNavEl.addEventListener('click', onJumpClick);
  mobileIndexEl.addEventListener('click', onJumpClick);

  showTagsToggle.addEventListener('change', (e) => {
    state.showTags = e.target.checked;
    setShowTags(state.showTags);
    shellEl.classList.toggle('tags-hidden', !state.showTags);
  });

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

  sourceButtons.forEach(button => button.addEventListener('click', () => {
    const view = button.dataset.source === 'codetop' ? 'codetop' : viewSel.value;
    if (view === state.view) return;
    state.view = view;
    setListView(view);
    renderRows();
  }));
  companySel.addEventListener('change', () => {
    state.company = companySel.value;
    persistFilters();
    renderRows();
  });

  randomBtn.addEventListener('click', () => {
    const rows = orderedFilteredProblems();
    if (!rows.length) return;
    const pool = rows.filter((p) => problemStatus(p.id, progress) !== 'solved');
    const finalPool = pool.length ? pool : rows;
    const pick = finalPool[Math.floor(Math.random() * finalPool.length)];
    writeListQueue();
    location.hash = `#/problem/${pick.id}`;
  });

  resetFiltersBtn.addEventListener('click', () => {
    state.q = '';
    state.diff = '';
    state.tag = '';
    state.status = '';
    if (state.view === 'codetop') state.company = companySel.value = '0';
    container.querySelector('#f-q').value = '';
    diffSel.value = '';
    tagSel.value = '';
    statusSel.value = '';
    persistFilters();
    renderRows();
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
      writeListQueue();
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

  renderRows(progress);

  try {
    const scrollY = Number(sessionStorage.getItem(sessionKey(LIST_SCROLL_KEY)));
    sessionStorage.removeItem(sessionKey(LIST_SCROLL_KEY));
    if (Number.isFinite(scrollY) && scrollY > 0) window.scrollTo(0, scrollY);
  } catch {
    // ignore
  }

  return () => {
    cleanupSelects();
    spyObserver?.disconnect();
    unbindTopbar();
    railNavEl.removeEventListener('click', onJumpClick);
    mobileIndexEl.removeEventListener('click', onJumpClick);
    try {
      sessionStorage.setItem(sessionKey(LIST_SCROLL_KEY), String(window.scrollY || 0));
    } catch {
      // ignore
    }
  };
}
