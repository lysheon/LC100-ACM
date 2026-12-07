// 全局 ⌘K / Ctrl+K 命令面板弹窗：瞬时检索 100 道题目与 13 篇知识文章

import { problems } from '../../problems/index.js';
import { articles } from '../../knowledge/index.js';
import { problemStatus } from '../store.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };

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
      return (
        String(p.id).includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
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
      const st = problemStatus(p.id);
      const mark = st === 'solved' ? '<span class="solved">✓</span>' : st === 'attempted' ? '<span class="attempted">◐</span>' : '—';
      const cur = idx++;
      html += `
        <button type="button" class="cmdk-item${cur === activeIndex ? ' active' : ''}" data-cmdk-idx="${cur}">
          <span class="status" style="width:16px">${mark}</span>
          <span class="pid" style="width:32px">${p.id}</span>
          <span class="cmdk-item-title">${escapeHtml(p.title)}</span>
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
          <span style="color:var(--sky);font-size:12px">文档</span>
          <span class="cmdk-item-title">${escapeHtml(a.title)}</span>
        </button>`;
    }
  }
  listEl.innerHTML = html;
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
          <input type="search" id="cmdk-input" placeholder="搜索题号、题名、标签或知识文章…" autocomplete="off" spellcheck="false">
          <span class="kbd-pill">ESC</span>
        </div>
        <div class="cmdk-list" id="cmdk-list"></div>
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
