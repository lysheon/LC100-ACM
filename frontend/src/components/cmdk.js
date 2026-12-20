// 全局 ⌘K / Ctrl+K 命令面板，支持按题号、题名、专题和标签检索。

import { problems } from '../../../problems/index.js';
import { chapterByProblemId, problemMatcher } from '../pages/home/problem-search.js';
import { getProgress, problemStatus } from '../../../shared/records/index.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };

let previousFocus;
let isOpen = false;
let activeIndex = 0;
let flatItems = [];

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function statusSvg(id, progress) {
  const st = problemStatus(id, progress);
  if (st === 'solved') {
    return '<span class="status-icon solved"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="rgba(16,185,129,0.12)" stroke="currentColor" stroke-width="1.6"/><path d="m8.5 12.5 2.3 2.3 4.7-5"/></svg></span>';
  }
  if (st === 'attempted') {
    return '<span class="status-icon attempted"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9" stroke-dasharray="28 10"/></svg></span>';
  }
  return '<span class="status-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/></svg></span>';
}

function getRoot() {
  return document.getElementById('cmdk-root');
}

function renderList(query) {
  const root = getRoot();
  const listEl = root?.querySelector('#cmdk-list');
  if (!listEl) return;

  const matchedProblems = problems.filter(problemMatcher(query)).slice(0, query.trim() ? 12 : 6);
  const progress = getProgress();
  flatItems = matchedProblems.map(p => ({ hash: `#/problem/${p.id}` }));
  activeIndex = Math.min(activeIndex, Math.max(0, flatItems.length - 1));

  root.querySelector('#cmdk-input').removeAttribute('aria-activedescendant');
  if (!flatItems.length) {
    listEl.innerHTML = '<div class="empty-tip">没有匹配的题目</div>';
    return;
  }

  let idx = 0;
  let html = '';
  if (matchedProblems.length) {
    html += '<div class="cmdk-group-label" role="presentation">题目</div>';
    for (const p of matchedProblems) {
      const cur = idx++;
      const chapter = chapterByProblemId.get(p.id) || '';
      html += `
        <button type="button" class="cmdk-item${cur === activeIndex ? ' active' : ''}" role="option" tabindex="-1" id="cmdk-item-${cur}" aria-selected="${cur === activeIndex}" data-cmdk-idx="${cur}">
          ${statusSvg(p.id, progress)}
          <span class="pid" style="width:30px">${p.id}</span>
          <span class="cmdk-item-title">${escapeHtml(p.title)}</span>
          ${chapter ? `<span class="cmdk-chapter">${escapeHtml(chapter)}</span>` : ''}
          <span class="diff ${p.difficulty}">${DIFF_LABEL[p.difficulty]}</span>
        </button>`;
    }
  }
  listEl.innerHTML = html;
  highlight(activeIndex);
}

function highlight(index) {
  const root = getRoot();
  const current = root.querySelector('.cmdk-item.active');
  current?.classList.remove('active');
  current?.setAttribute('aria-selected', 'false');
  activeIndex = index;
  const button = root.querySelector('#cmdk-item-' + index);
  if (!button) return;
  button.classList.add('active');
  button.setAttribute('aria-selected', 'true');
  root.querySelector('#cmdk-input').setAttribute('aria-activedescendant', button.id);
  button.scrollIntoView({ block: 'nearest' });
}

export function closeCmdK() {
  const root = getRoot();
  if (!root) return;
  if (!isOpen) return;
  isOpen = false;
  root.innerHTML = '';
  previousFocus?.focus({ preventScroll: true });
  previousFocus = null;
}

export function openCmdK() {
  const root = getRoot();
  if (!root) return;
  if (isOpen) return;
  previousFocus = document.activeElement;
  isOpen = true;
  activeIndex = 0;

  root.innerHTML = `
    <div class="cmdk-backdrop" role="dialog" aria-modal="true" aria-label="全局快速搜索">
      <div class="cmdk-dialog">
        <div class="cmdk-input-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="color:var(--text-muted);flex-shrink:0"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="search" id="cmdk-input" role="combobox" aria-label="搜索题目" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list" placeholder="搜索题号、题名、专题或标签…" autocomplete="off" spellcheck="false">
          <span class="kbd-pill">ESC</span>
        </div>
        <div class="cmdk-list" id="cmdk-list" role="listbox" aria-label="匹配题目"></div>
        <div class="cmdk-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>↵</kbd> 打开</span>
          <span><kbd>Esc</kbd> 关闭</span>
        </div>
      </div>
    </div>
  `;

  const input = root.querySelector('#cmdk-input');
  const backdrop = root.querySelector('.cmdk-backdrop');
  renderList('');
  input.focus();

  const selectCurrent = () => {
    const item = flatItems[activeIndex];
    if (!item) return;
    closeCmdK();
    location.hash = item.hash;
  };

  input.addEventListener('input', () => {
    activeIndex = 0;
    renderList(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Tab') {
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatItems.length) {
        highlight((activeIndex + 1) % flatItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatItems.length) {
        highlight((activeIndex - 1 + flatItems.length) % flatItems.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      selectCurrent();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeCmdK();
    }
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      closeCmdK();
      return;
    }
    const itemBtn = e.target.closest('[data-cmdk-idx]');
    if (itemBtn) {
      activeIndex = Number(itemBtn.dataset.cmdkIdx);
      selectCurrent();
    }
  });
}

export function initCmdK() {
  document.addEventListener('keydown', (e) => {
    if (e.isComposing || e.defaultPrevented) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) closeCmdK();
      else openCmdK();
    } else if (e.key === 'Escape' && isOpen) {
      closeCmdK();
    }
  });
}
