import { escapeHtml } from '../utils/html.js';
// 右侧滑出抽屉（Drawer）：承载题目速览和数据备份

import { rankedProblemIds } from '../../../problems/collections/index.js';
import { loadProblem } from '../../../problems/index.js';
import { loadSolutionGuide } from './solution-guide.js';
import { md } from '../utils/markdown.js';
import {
  exportBackup,
  importAll,
  flushDrafts,
  syncRecords,
  user,
  MAX_BACKUP_BYTES,
} from '../services/account.js';
import { enhanceSelects } from './select.js';
import { confirmDialog } from './confirm.js';
import { renderTabbedCodeBlock, bindCodeCopy } from './codeblock.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };

let activeCleanup = null;

function getRoot() {
  return document.getElementById('drawer-root');
}

export function closeDrawer() {
  const root = getRoot();
  if (!root) return;
  const backdrop = root.querySelector('.drawer-backdrop');
  if (backdrop) backdrop.classList.remove('open');
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  if (backdrop) setTimeout(() => backdrop.remove(), 210);
}

export function openDrawer({ title, bodyHtml, footerHtml = '', onMount = null }) {
  const root = getRoot();
  if (!root) return;
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  root.innerHTML = `
    <div class="drawer-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <aside class="drawer-panel">
        <div class="drawer-head">
          <h2>${escapeHtml(title)}</h2>
          <button type="button" class="top-btn icon-only" data-drawer-close aria-label="关闭抽屉">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="drawer-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="drawer-foot">${footerHtml}</div>` : ''}
      </aside>
    </div>
  `;

  const backdrop = root.querySelector('.drawer-backdrop');
  const onKeydown = e => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('.confirm-backdrop, .cselect.open')) return;
    closeDrawer();
  };
  const onBackdropClick = e => {
    if (e.target === backdrop || e.target.closest('[data-drawer-close]')) closeDrawer();
  };

  document.addEventListener('keydown', onKeydown);
  backdrop.addEventListener('click', onBackdropClick);

  let mountDispose = null;
  if (typeof onMount === 'function') {
    mountDispose = onMount(root.querySelector('.drawer-panel')) || null;
  }

  activeCleanup = () => {
    document.removeEventListener('keydown', onKeydown);
    backdrop.removeEventListener('click', onBackdropClick);
    if (typeof mountDispose === 'function') mountDispose();
  };

  requestAnimationFrame(() => backdrop.classList.add('open'));
}

export async function openProblemPreviewDrawer(problemId) {
  openDrawer({
    title: `题目 #${problemId}`,
    bodyHtml: '<div class="empty-tip">正在加载题目内容…</div>',
  });

  try {
    const p = await loadProblem(problemId);
    const bodyHtml = `
      <div class="head-tags" style="margin-bottom:14px">
        <span class="diff ${p.difficulty}">${DIFF_LABEL[p.difficulty]}</span>
        ${p.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
      </div>
      <div class="seg" id="drawer-tab-seg" style="margin-bottom:16px">
        <button type="button" data-dtab="desc" class="active">题面</button>
        <button type="button" data-dtab="idea">结构化解析</button>
      </div>
      <div id="drawer-problem-content" class="desc">${md(p.description)}</div>
    `;
    const footerHtml = `
      ${rankedProblemIds.has(p.id) ? `<a class="btn ghost" style="margin-right:auto" href="https://leetcode.cn/problems/${encodeURIComponent(p.slug)}/" target="_blank" rel="noopener noreferrer">力扣原题 ↗</a>` : ''}
      <button type="button" class="btn" data-drawer-close>关闭</button>
      <a class="btn primary" href="#/problem/${p.id}" data-drawer-close>进入做题 →</a>
    `;

    let solLang = 'python';
    let guideHtml;
    function renderStructuredAnalysis() {
      const hints = Array.isArray(p.hints) ? p.hints : [];
      const tabs = [
        {
          id: 'python',
          label: 'Python3',
          lang: 'python',
          code: p.solutions?.core?.python || p.solutions?.acm?.python || '',
        },
        {
          id: 'javascript',
          label: 'JavaScript',
          lang: 'javascript',
          code: p.solutions?.core?.javascript || p.solutions?.acm?.javascript || '',
        },
        { id: 'cpp', label: 'C++', lang: 'cpp', code: p.solutions?.core?.cpp || p.solutions?.acm?.cpp || '' },
      ].filter(t => Boolean(t.code));
      const codeCardHtml = renderTabbedCodeBlock({ tabs, activeId: solLang, groupId: 'drawer-sol' });
      return `
        <div class="sol-sections">
          ${guideHtml || ''}
          <section class="sol-card">
            <div class="sol-card-head">
              <span class="sol-card-title"><span class="sol-step">01</span>核心思路</span>
            </div>
            <div class="sol-card-body">${md(p.idea)}</div>
          </section>
          <section class="sol-card">
            <div class="sol-card-head">
              <span class="sol-card-title"><span class="sol-step">02</span>代码拆解</span>
            </div>
            <div class="sol-card-body">${md(p.explanation)}</div>
          </section>
          ${
            hints.length
              ? `<section class="sol-card">
                  <div class="sol-card-head">
                    <span class="sol-card-title"><span class="sol-step">03</span>关键要点</span>
                  </div>
                  <div class="sol-card-body">
                    <ol class="sol-hints">${hints.map(h => `<li>${escapeHtml(h)}</li>`).join('')}</ol>
                  </div>
                </section>`
              : ''
          }
          ${
            codeCardHtml
              ? `<section class="sol-card">
                  <div class="sol-card-head">
                    <span class="sol-card-title"><span class="sol-step">${hints.length ? '04' : '03'}</span>参考实现</span>
                  </div>
                  ${codeCardHtml}
                </section>`
              : ''
          }
        </div>`;
    }

    openDrawer({
      title: `${p.id}. ${p.title}`,
      bodyHtml,
      footerHtml,
      onMount(panel) {
        const seg = panel.querySelector('#drawer-tab-seg');
        const content = panel.querySelector('#drawer-problem-content');

        const bindSolEvents = () => {
          content.querySelectorAll('[data-code-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
              const lang = btn.dataset.codeTab;
              if (!lang || lang === solLang) return;
              solLang = lang;
              content.innerHTML = renderStructuredAnalysis();
              bindSolEvents();
            });
          });
          bindCodeCopy(content);
        };

        seg?.addEventListener('click', async e => {
          const tab = e.target.dataset.dtab;
          if (!tab) return;
          seg.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.dtab === tab));
          if (tab === 'desc') {
            content.innerHTML = md(p.description);
          } else {
            if (guideHtml === undefined) {
              content.innerHTML = '<div class="sol-loading-tip">正在加载题解…</div>';
              guideHtml = await loadSolutionGuide(p).catch(() => '');
              if (!panel.isConnected || !seg.querySelector('[data-dtab="idea"].active')) return;
            }
            content.innerHTML = renderStructuredAnalysis();
            bindSolEvents();
          }
        });
      },
    });
  } catch (err) {
    openDrawer({
      title: '加载失败',
      bodyHtml: `<div class="empty-tip">${escapeHtml(err?.message || '无法加载题目')}</div>`,
    });
  }
}

export function openDataBackupDrawer() {
  openDrawer({
    title: '本地数据备份',
    bodyHtml: `
      <p style="margin-top:0;color:var(--text-body)">${user ? '导出或导入当前账号的刷题进度、总结、草稿与错题。' : '游客进度保存在当前浏览器，可导出 JSON 备份。'}</p>
      <div style="display:flex;flex-direction:column;gap:14px;margin-top:18px">
        <div class="card" style="padding:16px">
          <div class="card-title">导出备份</div>
          <div class="card-subtitle">下载当前进度、提交历史、总结、错题与草稿</div>
          <label style="display:block;margin:12px 0"><input type="checkbox" id="drawer-include-code" checked> 包含历史代码</label>
          <button type="button" class="btn primary" id="drawer-export-btn">导出 JSON 备份</button>
        </div>
        <div class="card" style="padding:16px">
          <div class="card-title">导入备份</div>
          <div class="card-subtitle" style="margin-bottom:12px">选择先前导出的备份文件恢复数据</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <select id="drawer-import-mode" aria-label="导入方式">
              <option value="merge">合并现有数据</option>
              <option value="replace">替换现有数据</option>
            </select>
            <button type="button" class="btn" id="drawer-import-btn">选择备份文件</button>
            <input type="file" id="drawer-import-file" accept=".json,application/json" hidden>
          </div>
        </div>
        <div id="drawer-backup-tip" style="font-size:12.5px;color:var(--sky)" role="status" aria-live="polite"></div>
      </div>
    `,
    onMount(panel) {
      const cleanupSelects = enhanceSelects(panel);
      const tip = panel.querySelector('#drawer-backup-tip');
      const showTip = (msg, isError = false) => {
        tip.style.color = isError ? 'var(--rose)' : 'var(--emerald)';
        tip.textContent = msg;
      };

      panel.querySelector('#drawer-export-btn').addEventListener('click', async event => {
        const button = event.currentTarget;
        button.disabled = true;
        try {
          const saved = flushDrafts();
          if (!saved.ok) throw saved.error;
          const data = await exportBackup(panel.querySelector('#drawer-include-code').checked);
          const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `lc100-acm-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(a.href);
          showTip('已导出备份文件。');
        } catch (err) {
          showTip(`导出失败：${err?.message || '无法读取本地数据'}`, true);
        } finally {
          button.disabled = false;
        }
      });

      const fileInput = panel.querySelector('#drawer-import-file');
      const modeSelect = panel.querySelector('#drawer-import-mode');
      panel.querySelector('#drawer-import-btn').addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        if (file.size > MAX_BACKUP_BYTES) {
          showTip('文件超过 5 MiB 限制，未读取。', true);
          return;
        }
        try {
          const payload = JSON.parse(await file.text());
          const mode = modeSelect.value;
          const desc =
            mode === 'replace' ? '替换模式会替换当前使用的刷题记录。' : '合并模式会保留未冲突的刷题记录。';
          const ok = await confirmDialog({
            title: `导入 ${file.name}？`,
            message: desc,
            confirmText: mode === 'replace' ? '确认替换' : '确认导入',
            danger: mode === 'replace',
          });
          if (!ok) return;
          const result = importAll(payload, { mode });
          await syncRecords();
          showTip(`导入成功（${result.imported} 项），即将刷新…`);
          setTimeout(() => location.reload(), 650);
        } catch (err) {
          showTip(`导入失败：${err?.message || '文件格式无效'}`, true);
        }
      });
      return cleanupSelects;
    },
  });
}
