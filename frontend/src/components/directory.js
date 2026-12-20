// 题目页左侧跳转目录，分组方式跟随题库视图。
// - 分组可折叠（状态持久化）；打开时自动展开当前所在组并滚动定位到当前项
// - fixed 悬浮不占位；点击条目跳转并自动收起；点击面板外任意处或 Esc 收起
// - 开合状态存 localStorage（默认收起）

import { getProgress, problemStatus } from '../../../shared/records/index.js';

const OPEN_KEY = 'hot100_dir_open_v1';
const COLLAPSED_KEY = 'hot100_dir_collapsed_v1';
const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };

function readJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 忽略存储失败
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function statusIcon(st) {
  if (st === 'solved') return '<span class="solved" title="已通过">✓</span>';
  if (st === 'attempted') return '<span class="attempted" title="已尝试">◐</span>';
  return '<span title="未开始">—</span>';
}

export function mountDirectory(currentId, tab, { title, groups, review }) {
  const panel = document.createElement('nav');
  panel.id = 'dir-panel';
  panel.className = 'dir-panel';
  panel.setAttribute('aria-label', '跳转目录');
  panel.hidden = true;

  document.body.append(panel);

  panel.innerHTML = `
    <div class="dir-head"><span>${escapeHtml(title)}</span><button type="button" class="dir-close" aria-label="收起目录">×</button></div>
    <div class="dir-body"></div>
  `;
  const body = panel.querySelector('.dir-body');

  // 分组折叠状态：localStorage 里的已折叠 key 集合；null = 尚未初始化（默认只展开当前所在组）
  const currentGroupKey = groups.find((g) => g.key && g.list.some((p) => p.id === currentId))?.key ?? null;
  let collapsed = readJson(COLLAPSED_KEY, null);
  if (!Array.isArray(collapsed)) {
    collapsed = groups.filter((g) => g.key && g.key !== currentGroupKey).map((g) => g.key);
  }
  const collapsedSet = new Set(collapsed);

  function persistCollapsed() {
    writeJson(COLLAPSED_KEY, [...collapsedSet]);
  }

  function problemRowHtml(p, progress) {
    return `
      <button type="button" class="dir-row${p.id === currentId ? ' active' : ''}" data-hash="#/problem/${p.id}${review ? '?review=1' : ''}">
        <span class="status">${statusIcon(problemStatus(p.id, progress))}</span>
        <span class="pid">${p.id}</span>
        <span class="ptitle">${escapeHtml(p.title)}</span>
        <span class="diff ${p.difficulty}">${DIFF_LABEL[p.difficulty]}</span>
      </button>`;
  }

  function render() {
    const progress = getProgress();
    body.innerHTML = groups
      .map((g) => {
        if (!g.key) return `<div class="dir-group">${g.list.map(p => problemRowHtml(p, progress)).join('')}</div>`;
        const solved = g.list.filter((p) => problemStatus(p.id, progress) === 'solved').length;
        const isCollapsed = collapsedSet.has(g.key);
        return `
          <div class="dir-group" data-group="${escapeHtml(g.key)}">
            <button type="button" class="dir-group-head" aria-expanded="${!isCollapsed}">
              <span class="dir-group-arrow" aria-hidden="true">${isCollapsed ? '▸' : '▾'}</span>
              <span>${escapeHtml(g.label)}</span>
              <span class="dir-group-count">${solved}/${g.list.length}</span>
            </button>
            <div class="dir-group-body"${isCollapsed ? ' hidden' : ''}>${isCollapsed ? '' : g.list.map(p => problemRowHtml(p, progress)).join('')}</div>
          </div>`;
      })
      .join('');
  }

  function setOpen(open, { persist = true } = {}) {
    panel.hidden = !open;
    tab.setAttribute('aria-expanded', String(open));
    if (persist) writeJson(OPEN_KEY, open);
  }

  // 打开时：展开当前所在组（若被折叠）并把当前项滚到可视区域
  function locateCurrent() {
    if (currentGroupKey && collapsedSet.has(currentGroupKey)) {
      collapsedSet.delete(currentGroupKey);
      persistCollapsed();
    }
    render();
    panel.querySelector('.dir-row.active')?.scrollIntoView({ block: 'center' });
  }

  tab.addEventListener('click', () => {
    setOpen(panel.hidden);
    if (panel.hidden) return;
    locateCurrent();
    panel.querySelector('.dir-row.active')?.focus({ preventScroll: true });
  });
  const close = () => {
    setOpen(false);
    tab.focus({ preventScroll: true });
  };
  panel.querySelector('.dir-close').addEventListener('click', close);

  panel.addEventListener('click', (e) => {
    // 组头折叠/展开
    const head = e.target.closest('.dir-group-head');
    if (head) {
      const key = head.closest('.dir-group').dataset.group;
      if (collapsedSet.has(key)) collapsedSet.delete(key);
      else collapsedSet.add(key);
      persistCollapsed();
      render();
      return;
    }
    // 条目跳转并自动收起
    const row = e.target.closest('.dir-row');
    if (!row) return;
    setOpen(false);
    location.hash = row.dataset.hash;
  });

  // 点击面板外任意处 / Esc 自动收起
  const onDocClick = (e) => {
    if (panel.hidden) return;
    if (panel.contains(e.target) || tab.contains(e.target)) return;
    setOpen(false);
  };
  const onKeydown = (e) => {
    if (e.key === 'Escape' && !panel.hidden) close();
  };
  document.addEventListener('click', onDocClick, true);
  document.addEventListener('keydown', onKeydown);

  setOpen(readJson(OPEN_KEY, false) === true, { persist: false });
  if (!panel.hidden) locateCurrent();

  return {
    dispose() {
      document.removeEventListener('click', onDocClick, true);
      document.removeEventListener('keydown', onKeydown);
      panel.remove();
    },
  };
}
