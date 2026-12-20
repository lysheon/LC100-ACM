import { escapeHtml } from '../../utils/html.js';
// 题库列表页：参考力扣 Hot 100 官方 17 章节索引榜单 + 右侧吸顶目录 + 显示标签开关 + 速览抽屉

import { sessionKey } from '../../services/account.js';
import { problems, allTags } from '../../../../problems/index.js';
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
} from '../../services/account.js';
import { getShowTags, setShowTags } from '../../store/display.js';
import { codeTopExtraIds } from '../../../../problems/collections/index.js';
import { codeTopRows, groupProblems, LIST_QUEUE_KEY } from './problem-list.js';
import { problemMatcher } from './problem-search.js';
export { codeTopRows } from './problem-list.js';
import { isReviewDue } from '../../../../shared/records/review.js';
import { topbarHtml, bindTopbar } from '../../components/topbar.js';
import { openProblemPreviewDrawer } from '../../components/drawer.js';
import { enhanceSelects } from '../../components/select.js';
import { rankings, updated } from '../../../../problems/rankings/codetop.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };
const DIFF_ORDER = ['easy', 'medium', 'hard'];
const VIEWS = [
  ['plan', '官方榜单'],
  ['diff', '按难度分组'],
  ['tags', '按专题分组'],
  ['flat', '平铺列表'],
];

const STATUS_FILTERS = [
  ['', '全部状态'],
  ['none', '未开始'],
  ['attempted', '已尝试'],
  ['solved', '已通过'],
  ['mistake', '错题'],
  ['review', '待复习'],
];

const LIST_SCROLL_KEY = 'hot100_list_scroll_y';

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
  const studyRows = problems.filter(p => !codeTopExtraIds.has(p.id));
  const total = studyRows.length;
  const solvedCount = studyRows.filter(p => problemStatus(p.id, progress) === 'solved').length;
  const pct = total ? Math.round((solvedCount / total) * 100) : 0;

  const diffStats = DIFF_ORDER.map(d => {
    const list = studyRows.filter(p => p.difficulty === d);
    const solved = list.filter(p => problemStatus(p.id, progress) === 'solved').length;
    return { d, label: DIFF_LABEL[d], solved, total: list.length };
  });

  function statusIcon(id) {
    const st = problemStatus(id, progress);
    if (st === 'solved') {
      return '<span role="img" class="status-icon solved" aria-label="已通过" title="已通过"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="rgba(16,185,129,0.12)" stroke="currentColor" stroke-width="1.6"/><path d="m8.5 12.5 2.3 2.3 4.7-5"/></svg></span>';
    }
    if (st === 'attempted') {
      return '<span role="img" class="status-icon attempted" aria-label="已尝试" title="已尝试"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9" stroke-dasharray="28 10"/></svg></span>';
    }
    return '<span role="img" class="status-icon" aria-label="未开始" title="未开始"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/></svg></span>';
  }

  function rowHtml(p) {
    return `
      <div class="plist-row${p.frequency ? ' codetop-row' : ''}" data-pid="${p.id}">
        <div class="status">${statusIcon(p.id)}</div>
        <div class="pid">${p.id}</div>
        <div class="ptitle"><a href="#/problem/${p.id}">${escapeHtml(p.title)}</a></div>
        <div class="row-tags">${p.tags
          .slice(0, 2)
          .map(t => `<span class="tag">${escapeHtml(t)}</span>`)
          .join('')}</div>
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
          <h1 class="hero-title"><span id="study-prefix">LeetCode </span><span class="accent-grad" id="list-name">Hot100</span></h1>
        </div>
        <div class="seg" id="list-source" role="group" aria-label="题单排序">
          <button type="button" data-source="study">Hot100</button>
          <button type="button" data-source="codetop">CodeTop</button>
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
        <div class="filter-bar" role="search" aria-label="题目筛选">
          <div class="search-field">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="search" id="f-q" aria-label="搜索题目" placeholder="题号、题名或力扣链接" value="${escapeHtml(state.q)}">
          </div>
          <div class="filter-selects">
            <select id="f-diff" aria-label="按难度筛选">
              <option value="">全部难度</option>
              ${DIFF_ORDER.map(d => `<option value="${d}">${DIFF_LABEL[d]}</option>`).join('')}
            </select>
            <select id="f-tag" aria-label="按标签筛选">
              <option value="">全部标签</option>
              ${allTags.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')}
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
                ${Object.entries(rankings)
                  .map(([id, entry]) => `<option value="${id}">${escapeHtml(entry.name)}</option>`)
                  .join('')}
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
                      s => `
                    <div class="rail-diff-item">
                      <span class="rail-diff-label ${s.d}">${s.label}</span>
                      <span class="rail-diff-val tabular">${s.solved}/${s.total}</span>
                    </div>`,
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
    if (state.diff && p.difficulty !== state.diff) return false;
    if (state.tag && !p.tags.includes(state.tag)) return false;
    if (state.status === 'mistake') {
      if (!mistakes[p.id]) return false;
    } else if (state.status === 'review') {
      if (!mistakes[p.id] || !isReviewDue(learning.problems[String(p.id)]?.review, now)) return false;
    } else if (state.status && problemStatus(p.id, progress) !== state.status) {
      return false;
    }
    return matchesQuery(p);
  }

  let matchesQuery;
  let visibleRows;

  function writeListQueue() {
    try {
      sessionStorage.setItem(
        sessionKey(LIST_QUEUE_KEY),
        JSON.stringify({
          view: state.view,
          company: state.company,
          ids: visibleRows.map(p => p.id),
        }),
      );
    } catch {
      // ignore
    }
  }

  let saveFiltersTimer = null;
  function persistFilters() {
    clearTimeout(saveFiltersTimer);
    saveFiltersTimer = null;
    setListFilters({
      q: state.q,
      diff: state.diff,
      tag: state.tag,
      status: state.status,
      company: state.company,
    });
  }

  // 搜索结果自动展开，不改动平时的章节折叠偏好。
  const collapsedSearch = new Set();
  function isGroupCollapsed(key) {
    if (state.q.trim()) return collapsedSearch.has(key);
    return state.view === 'diff' ? !collapsed.has(key) : collapsed.has(key);
  }

  function toggleSections(keys, close) {
    const searching = Boolean(state.q.trim());
    const set = searching ? collapsedSearch : collapsed;
    const add = !searching && state.view === 'diff' ? !close : close;
    keys.forEach(key => (add ? set.add(key) : set.delete(key)));
    if (!searching) setCollapsedGroups([...collapsed]);
    renderRows();
  }

  function groupHtml(key, label, list, chapterIdx = null) {
    const solved = list.filter(p => problemStatus(p.id, progress) === 'solved').length;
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
          ${list.map(p => rowHtml(p)).join('')}
        </div>
      </section>`;
  }

  let lastGroupKeys = [];

  function syncToggleGroupsBtn() {
    toggleBtn.hidden = !lastGroupKeys.length;
    if (toggleBtn.hidden) return;
    const allCollapsed = lastGroupKeys.length > 0 && lastGroupKeys.every(k => isGroupCollapsed(k));
    toggleBtn.textContent = allCollapsed ? '全部展开' : '全部折叠';
    toggleBtn.setAttribute('aria-expanded', String(!allCollapsed));
  }

  function renderPlanIndices(planGroups) {
    const isPlan = state.view === 'plan' && planGroups.length > 0;
    planLayoutEl.classList.toggle('has-rail', isPlan);
    planRailEl.hidden = !isPlan;
    mobileIndexEl.hidden = !isPlan || planGroups.length === 0;
    if (!isPlan) return;

    railNavEl.innerHTML = planGroups
      .map(({ key, label, list, idx }) => {
        const solved = list.filter(p => problemStatus(p.id, progress) === 'solved').length;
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
      .map(({ key, label, list, idx }) => {
        const solved = list.filter(p => problemStatus(p.id, progress) === 'solved').length;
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
    mistakes = ['mistake', 'review'].includes(state.status) ? getMistakes() : null;
    const byFrequency = state.view === 'codetop';
    for (const button of sourceButtons) {
      const active = (button.dataset.source === 'codetop') === byFrequency;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    container.querySelector('#study-prefix').hidden = byFrequency;
    container.querySelector('#list-name').textContent = byFrequency ? 'CodeTop' : 'Hot100';
    container.querySelector('#study-views').hidden = byFrequency;
    container.querySelector('#company-filter').hidden = !byFrequency;
    container.querySelector('.codetop-meta').hidden = !byFrequency;
    syncResetFiltersBtn();
    matchesQuery = problemMatcher(state.q);
    const source = byFrequency ? codeTopRows(problems, state.company) : studyRows;
    const completed = source.filter(p => problemStatus(p.id, progress) === 'solved').length;
    container.querySelector('.progress-pill strong').textContent = completed + ' / ' + source.length;
    container.querySelector('.progress-pill .mini-bar > div').style.width =
      (source.length ? Math.round((100 * completed) / source.length) : 0) + '%';
    const filtered = source.filter(match);
    const groups = byFrequency
      ? [{ key: '', label: '', list: filtered }]
      : groupProblems(filtered, state.view);
    visibleRows = groups.flatMap(g => g.list);
    renderPlanIndices(groups);
    if (state.view === 'flat' || byFrequency) {
      const rows = visibleRows;
      if (byFrequency) {
        const solved = rows.filter(p => problemStatus(p.id, progress) === 'solved').length;
        container.querySelector('#frequency-summary').textContent =
          rows.length === source.length
            ? `共 ${source.length} 题，按频度降序`
            : `筛选结果 · 已通过 ${solved} / ${rows.length}`;
      }
      randomBtn.disabled = !rows.length;
      wrapEl.innerHTML = `<div class="plist">${
        rows.length ? rows.map(p => rowHtml(p)).join('') : '<div class="empty-tip">没有匹配的题目</div>'
      }</div>`;
      lastGroupKeys = [];
      syncToggleGroupsBtn();
      bindScrollSpy();
      return;
    }

    wrapEl.innerHTML = groups.length
      ? groups.map(({ key, label, list, idx }) => groupHtml(key, label, list, idx)).join('')
      : '<div class="plist"><div class="empty-tip">没有匹配的题目</div></div>';

    wrapEl.querySelectorAll('.pgroup-head').forEach(btn =>
      btn.addEventListener('click', () => {
        const key = btn.closest('.pgroup').dataset.group;
        toggleSections([key], !isGroupCollapsed(key));
      }),
    );

    lastGroupKeys = groups.map(g => g.key);
    randomBtn.disabled = !groups.length;
    syncToggleGroupsBtn();
    bindScrollSpy();
  }

  function syncResetFiltersBtn() {
    const hasFilter = Boolean(state.q.trim() || state.diff || state.tag || state.status);
    const byFrequency = state.view === 'codetop';
    resetFiltersBtn.hidden = !hasFilter && !(byFrequency && state.company !== '0');
  }

  function bindScrollSpy() {
    spyObserver?.disconnect();
    spyObserver = null;
    if (state.view !== 'plan' || !('IntersectionObserver' in window)) return;
    const sections = [...wrapEl.querySelectorAll('.pgroup[data-group]')];
    if (!sections.length) return;
    const setActive = key => {
      railNavEl.querySelectorAll('.rail-item').forEach(item => {
        item.classList.toggle('active', item.dataset.jump === key);
      });
    };
    setActive(sections[0].dataset.group);
    spyObserver = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) setActive(visible[0].target.dataset.group);
      },
      { rootMargin: '-76px 0px -65% 0px', threshold: 0 },
    );
    sections.forEach(sec => spyObserver.observe(sec));
  }

  function jumpToGroup(key) {
    if (isGroupCollapsed(key)) toggleSections([key], false);
    const target = container.querySelector(`#sec-${CSS.escape(key.replace(':', '-'))}`);
    if (target) {
      const top =
        target.getBoundingClientRect().top +
        window.scrollY -
        container.querySelector('.topbar-wrap').offsetHeight -
        12;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }
  }

  const onJumpClick = e => {
    const btn = e.target.closest('[data-jump]');
    if (btn) jumpToGroup(btn.dataset.jump);
  };
  railNavEl.addEventListener('click', onJumpClick);
  mobileIndexEl.addEventListener('click', onJumpClick);

  showTagsToggle.addEventListener('change', e => {
    state.showTags = e.target.checked;
    setShowTags(state.showTags);
    shellEl.classList.toggle('tags-hidden', !state.showTags);
  });

  const search = container.querySelector('#f-q');
  function updateSearch(event) {
    if (event.isComposing || search.value === state.q) return;
    state.q = search.value;
    collapsedSearch.clear();
    clearTimeout(saveFiltersTimer);
    saveFiltersTimer = setTimeout(persistFilters, 350);
    renderRows();
  }
  function flushSearch() {
    if (saveFiltersTimer !== null) persistFilters();
  }
  search.addEventListener('input', updateSearch);
  search.addEventListener('compositionend', updateSearch);
  search.addEventListener('keydown', event => {
    if (event.isComposing || event.keyCode === 229 || event.key !== 'Enter' || visibleRows.length !== 1)
      return;
    event.preventDefault();
    writeListQueue();
    location.hash = '#/problem/' + visibleRows[0].id;
  });
  window.addEventListener('pagehide', flushSearch);
  diffSel.addEventListener('change', e => {
    state.diff = e.target.value;
    persistFilters();
    renderRows();
  });
  tagSel.addEventListener('change', e => {
    state.tag = e.target.value;
    persistFilters();
    renderRows();
  });
  statusSel.addEventListener('change', e => {
    state.status = e.target.value;
    persistFilters();
    renderRows();
  });
  viewSel.addEventListener('change', e => {
    state.view = e.target.value;
    setListView(state.view);
    renderRows();
  });

  sourceButtons.forEach(button =>
    button.addEventListener('click', () => {
      const view = button.dataset.source === 'codetop' ? 'codetop' : viewSel.value;
      if (view === state.view) return;
      state.view = view;
      setListView(view);
      renderRows();
    }),
  );
  companySel.addEventListener('change', () => {
    state.company = companySel.value;
    persistFilters();
    renderRows();
  });

  randomBtn.addEventListener('click', () => {
    const rows = visibleRows;
    if (!rows.length) return;
    const pool = rows.filter(p => problemStatus(p.id, progress) !== 'solved');
    const finalPool = pool.length ? pool : rows;
    const pick = finalPool[Math.floor(Math.random() * finalPool.length)];
    writeListQueue();
    location.hash = `#/problem/${pick.id}`;
  });

  resetFiltersBtn.addEventListener('click', () => {
    state.q = '';
    collapsedSearch.clear();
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
    const allCollapsed = lastGroupKeys.length > 0 && lastGroupKeys.every(k => isGroupCollapsed(k));
    toggleSections(lastGroupKeys, !allCollapsed);
  });

  const handleRowInteraction = e => {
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

  wrapEl.addEventListener('click', handleRowInteraction);

  renderRows(progress);

  try {
    const scrollY = Number(sessionStorage.getItem(sessionKey(LIST_SCROLL_KEY)));
    sessionStorage.removeItem(sessionKey(LIST_SCROLL_KEY));
    if (Number.isFinite(scrollY) && scrollY > 0) window.scrollTo({ top: scrollY, behavior: 'instant' });
  } catch {
    // ignore
  }

  return () => {
    window.removeEventListener('pagehide', flushSearch);
    flushSearch();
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
