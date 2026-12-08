// 右侧滑出抽屉（Drawer）：承载题目速览解析、知识摘要与数据备份等深度/低频内容

import { officialProblemIds } from '../studyplan.js';
import { loadProblem } from '../../problems/index.js';
import { md } from '../md.js';
import { exportAll, importAll, flushDrafts, syncRecords, user, MAX_BACKUP_BYTES } from '../account.js';
import { enhanceSelects } from './select.js';
import { confirmDialog } from './confirm.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };

let activeCleanup = null;

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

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
  const onKeydown = (e) => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('.confirm-backdrop, .cselect.open')) return;
    closeDrawer();
  };
  const onBackdropClick = (e) => {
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
        ${p.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
      </div>
      <div class="seg" id="drawer-tab-seg" style="margin-bottom:16px">
        <button type="button" data-dtab="desc" class="active">题面</button>
        <button type="button" data-dtab="idea">结构化解析</button>
      </div>
      <div id="drawer-problem-content" class="desc">${md(p.description)}</div>
    `;
    const footerHtml = `
      ${officialProblemIds.has(p.id) ? `<a class="btn ghost" style="margin-right:auto" href="https://leetcode.cn/problems/${encodeURIComponent(p.slug)}/" target="_blank" rel="noopener noreferrer">力扣原题 ↗</a>` : ''}
      <button type="button" class="btn" data-drawer-close>关闭</button>
      <a class="btn primary" href="#/problem/${p.id}" data-drawer-close>进入做题 →</a>
    `;

    let solLang = 'python';
    function renderStructuredAnalysis() {
      const code = p.solutions?.core?.[solLang] || p.solutions?.acm?.[solLang] || '';
      const hints = Array.isArray(p.hints) ? p.hints : [];
      return `
        <div class="sol-sections">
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
                    <ol class="sol-hints">${hints.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ol>
                  </div>
                </section>`
              : ''
          }
          ${
            code
              ? `<section class="sol-card">
                  <div class="sol-card-head">
                    <span class="sol-card-title"><span class="sol-step">${hints.length ? '04' : '03'}</span>参考实现</span>
                    <div class="seg sol-lang-seg" id="drawer-sol-lang">
                      <button type="button" data-slang="python" class="${solLang === 'python' ? 'active' : ''}">Python</button>
                      <button type="button" data-slang="javascript" class="${solLang === 'javascript' ? 'active' : ''}">JS</button>
                      <button type="button" data-slang="cpp" class="${solLang === 'cpp' ? 'active' : ''}">C++</button>
                    </div>
                  </div>
                  <div class="code-with-copy">
                    <button type="button" class="copy-btn" data-drawer-copy>复制</button>
                    <pre><code>${escapeHtml(code)}</code></pre>
                  </div>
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
          content.querySelector('#drawer-sol-lang')?.addEventListener('click', (ev) => {
            const lang = ev.target.dataset.slang;
            if (!lang || lang === solLang) return;
            solLang = lang;
            content.innerHTML = renderStructuredAnalysis();
            bindSolEvents();
          });
          const copyBtn = content.querySelector('[data-drawer-copy]');
          copyBtn?.addEventListener('click', async () => {
            const text = content.querySelector('.code-with-copy code')?.textContent || '';
            try {
              await navigator.clipboard.writeText(text);
              copyBtn.textContent = '已复制 ✓';
            } catch {
              copyBtn.textContent = '复制失败';
            }
            setTimeout(() => { copyBtn.textContent = '复制'; }, 1400);
          });
        };

        seg?.addEventListener('click', (e) => {
          const tab = e.target.dataset.dtab;
          if (!tab) return;
          seg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.dtab === tab));
          if (tab === 'desc') {
            content.innerHTML = md(p.description);
          } else {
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
      <p style="margin-top:0;color:var(--text-body)">${user ? '导出或导入当前账号的刷题进度、草稿与错题。' : '游客进度保存在当前浏览器，可导出 JSON 备份。'}</p>
      <div style="display:flex;flex-direction:column;gap:14px;margin-top:18px">
        <div class="card" style="padding:16px">
          <div class="card-title">导出备份</div>
          <div class="card-subtitle" style="margin-bottom:12px">下载当前全部进度、错题与草稿文件</div>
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

      panel.querySelector('#drawer-export-btn').addEventListener('click', () => {
        try {
          const saved = flushDrafts();
          if (!saved.ok) throw saved.error;
          const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `lc100-acm-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(a.href);
          showTip('已导出备份文件。');
        } catch (err) {
          showTip(`导出失败：${err?.message || '无法读取本地数据'}`, true);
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
          const desc = mode === 'replace' ? '替换模式会替换当前使用的刷题记录。' : '合并模式会保留未冲突的刷题记录。';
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
