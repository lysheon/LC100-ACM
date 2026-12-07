// 全局 ⌘K / Ctrl+K 命令面板弹窗：瞬时检索 100 道题目、17 专题章节与 13 篇知识文章

import { problems } from '../../problems/index.js';
import { articles } from '../../knowledge/index.js';
import { STUDY_PLAN_SECTIONS } from '../studyplan.js';
import { problemStatus } from '../store.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };

const chapterByProblemId = new Map();
for (const sec of STUDY_PLAN_SECTIONS) {
  for (const id of sec.problemIds) chapterByProblemId.set(id, sec.title);
}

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

function statusSvg(id) {
  const st = problemStatus(id);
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

  const q = query.trim().toLowerCase();
  const matchedProblems = problems
    .filter((p) => {
      if (!q) return true;
      const chapter = (chapterByProblemId.get(p.id) || '').toLowerCase();
      return (
        String(p.id).includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        chapter.includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .slice(0, q ? 12 : 6);

  const matchedArticles = articles
    .filter((a) => {
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .slice(0, q ? 6 : 3);

  flatItems = [
    ...matchedProblems.map((p) => ({ type: 'problem', hash: `#/problem/${p.id}`, p })),
    ...matchedArticles.map((a) => ({ type: 'article', hash: `#/knowledge/${a.slug}`, a })),
  ];
  activeIndex = Math.min(activeIndex, Math.max(0, flatItems.length - 1));

  if (!flatItems.length) {
    listEl.innerHTML = '<div class="empty-tip">没有匹配的题目或知识文章</div>';
    return;
  }

  let idx = 0;
  let html = '';
  if (matchedProblems.length) {
    html += '<div class="cmdk-group-label">题目</div>';
    for (const p of matchedProblems) {
      const cur = idx++;
      const chapter = chapterByProblemId.get(p.id) || '';
      html += `
        <button type="button" class="cmdk-item${cur === activeIndex ? ' active' : ''}" data-cmdk-idx="${cur}">
          ${statusSvg(p.id)}
          <span class="pid" style="width:30px">${p.id}</span>
          <span class="cmdk-item-title">${escapeHtml(p.title)}</span>
          ${chapter ? `<span class="cmdk-chapter">${escapeHtml(chapter)}</span>` : ''}
          <span class="diff ${p.difficulty}">${DIFF_LABEL[p.difficulty]}</span>
        </button>`;
    }
  }
  if (matchedArticles.length) {
    html += '<div class="cmdk-group-label">知识补充</div>';
    for (const a of matchedArticles) {
      const cur = idx++;
      html += `
        <button type="button" class="cmdk-item${cur === activeIndex ? ' active' : ''}" data-cmdk-idx="${cur}">
          <span class="cmdk-doc-pill">文档</span>
          <span class="cmdk-item-title">${escapeHtml(a.title)}</span>
        </button>`;
    }
  }
  listEl.innerHTML = html;
  listEl.querySelector('.cmdk-item.active')?.scrollIntoView({ block: 'nearest' });
}

export function closeCmdK() {
  const root = getRoot();
  if (!root) return;
  isOpen = false;
  root.innerHTML = '';
}

export function openCmdK() {
  const root = getRoot();
  if (!root) return;
  isOpen = true;
  activeIndex = 0;

  root.innerHTML = `
    <div class="cmdk-backdrop" role="dialog" aria-modal="true" aria-label="全局快速搜索">
      <div class="cmdk-dialog">
        <div class="cmdk-input-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="color:var(--text-muted);flex-shrink:0"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="search" id="cmdk-input" placeholder="搜索题号、题名、专题或知识文档…" autocomplete="off" spellcheck="false">
          <span class="kbd-pill">ESC</span>
        </div>
        <div class="cmdk-list" id="cmdk-list"></div>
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
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatItems.length) {
        activeIndex = (activeIndex + 1) % flatItems.length;
        renderList(input.value);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatItems.length) {
        activeIndex = (activeIndex - 1 + flatItems.length) % flatItems.length;
        renderList(input.value);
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
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) closeCmdK();
      else openCmdK();
    } else if (e.key === 'Escape' && isOpen) {
      closeCmdK();
    }
  });
}
