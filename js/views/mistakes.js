// 错题集页面：按复习节奏分组，编辑复盘笔记使用右侧滑出抽屉

import { sessionKey } from '../account.js';
import { problems } from '../../problems/index.js';
import {
  getLearningState,
  getMistakes,
  recordProblemReview,
  removeMistake,
  updateMistakeDetails,
} from '../account.js';
import { isReviewDue } from '../review.js';
import { topbarHtml, bindTopbar } from './topbar.js';
import { openDrawer, closeDrawer } from '../components/drawer.js';
import { confirmDialog } from '../components/confirm.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };
const GROUPS = [
  { id: 'overdue', label: '已逾期', subtitle: '已超过计划时间，优先重做' },
  { id: 'today', label: '今日复习', subtitle: '今天需要巩固的错题' },
  { id: 'future', label: '后续计划', subtitle: '尚未到达下次复习时间' },
  { id: 'mastered', label: '已掌握', subtitle: '连续完成三轮独立复习' },
];
const REVIEW_QUEUE_KEY = 'hot100_review_queue';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtTime(ts) {
  const d = new Date(ts);
  if (!Number.isFinite(d.getTime())) return '时间未知';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function groupForReview(review, now, todayStart, tomorrowStart) {
  if (review && (review.stage >= 3 || (review.dueAt === 0 && review.lastReviewedAt > 0))) return 'mastered';
  if (!review || !review.dueAt) return 'today';
  if (isReviewDue(review, now) && review.dueAt < todayStart) return 'overdue';
  if (review.dueAt < tomorrowStart) return 'today';
  return 'future';
}

function reviewText(review) {
  if (!review || !review.dueAt) return '待开始复习';
  if (review.stage >= 3 || review.dueAt === 0) return '三轮已完成';
  return `进度 ${review.stage}/3 · 下次 ${fmtTime(review.dueAt)}`;
}

export function renderMistakes(container) {
  const selectedIds = new Set();
  let lastGroupIds = {};

  function openNoteDrawer(problem, learning) {
    const mistake = learning.mistake || { reason: '', note: '' };
    openDrawer({
      title: `复盘笔记 · ${problem.id}. ${problem.title}`,
      bodyHtml: `
        <form id="drawer-mistake-form" style="display:flex;flex-direction:column;gap:12px">
          <div>
            <label for="dm-reason" style="display:block;font-size:12.5px;color:var(--text-muted);margin-bottom:6px">失败原因</label>
            <textarea id="dm-reason" name="reason" rows="2" class="editor-fallback" style="min-height:64px;border:1px solid var(--border);border-radius:12px">${escapeHtml(mistake.reason)}</textarea>
          </div>
          <div>
            <label for="dm-note" style="display:block;font-size:12.5px;color:var(--text-muted);margin-bottom:6px">复习笔记</label>
            <textarea id="dm-note" name="note" rows="6" class="editor-fallback" style="min-height:140px;border:1px solid var(--border);border-radius:12px">${escapeHtml(mistake.note)}</textarea>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn" data-drawer-close>取消</button>
        <button type="button" class="btn primary" id="dm-save-btn">保存笔记</button>
      `,
      onMount(panel) {
        panel.querySelector('#dm-save-btn').addEventListener('click', () => {
          const reason = panel.querySelector('#dm-reason').value;
          const note = panel.querySelector('#dm-note').value;
          updateMistakeDetails(problem.id, { reason, note });
          closeDrawer();
          render();
        });
      },
    });
  }

  function itemHtml({ p, m, learning }, groupId) {
    const mistake = learning.mistake || { reason: '', note: '' };
    const reason = (mistake.reason || '').trim();
    const meta = [
      m.fails > 0 ? `错 ${m.fails} 次` : '手动收录',
      reviewText(learning.review),
      reason || '',
    ]
      .filter(Boolean)
      .join(' · ');
    const checked = selectedIds.has(p.id) ? ' checked' : '';
    const actions =
      groupId === 'mastered'
        ? `<button class="btn small ghost" type="button" data-note="${p.id}">笔记</button>
           <button class="btn small ghost btn-fail" type="button" data-remove="${p.id}">移除</button>`
        : `<button class="btn small btn-pass" type="button" data-review="pass" data-pid="${p.id}">通过</button>
           <button class="btn small btn-fail" type="button" data-review="fail" data-pid="${p.id}">未过</button>
           <button class="btn small ghost" type="button" data-note="${p.id}">笔记</button>
           <button class="btn small ghost btn-fail" type="button" data-remove="${p.id}">移除</button>`;

    return `
      <div class="mistake-row" data-pid="${p.id}">
        <input type="checkbox" data-select="${p.id}" aria-label="选择 ${escapeHtml(p.title)}"${checked}>
        <div class="pid">${p.id}</div>
        <div class="mistake-main">
          <div class="ptitle"><a href="#/problem/${p.id}">${escapeHtml(p.title)}</a></div>
          <div class="mistake-meta">${escapeHtml(meta)}</div>
        </div>
        <span class="diff ${p.difficulty}">${DIFF_LABEL[p.difficulty]}</span>
        <div class="mistake-actions">${actions}</div>
      </div>`;
  }

  container.innerHTML = `
    ${topbarHtml('mistakes')}
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1>错题集</h1>
          <p>判题未通过会自动收录，连续三轮复习通过后移入已掌握。</p>
        </div>
        <button class="btn" type="button" id="remove-selected" disabled>
          移除选中 (0)
        </button>
      </div>
      <div class="section-stack" id="mistakes-list-host" style="padding-top:16px"></div>
    </div>
  `;

  function render() {
    const mistakes = getMistakes();
    const state = getLearningState();
    const now = Date.now();
    const today = new Date(now);
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const tomorrowStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).getTime();
    const grouped = Object.fromEntries(GROUPS.map(({ id }) => [id, []]));

    const items = problems
      .filter((p) => mistakes[p.id])
      .map((p) => ({
        p,
        m: mistakes[p.id],
        learning: state.problems[String(p.id)] || { mistake: null, review: null },
      }));

    items.forEach((item) => {
      grouped[groupForReview(item.learning.review, now, todayStart, tomorrowStart)].push(item);
    });
    GROUPS.forEach(({ id }) =>
      grouped[id].sort((a, b) => (a.learning.review?.dueAt || 0) - (b.learning.review?.dueAt || 0) || b.m.addedAt - a.m.addedAt)
    );
    lastGroupIds = Object.fromEntries(GROUPS.map(({ id }) => [id, grouped[id].map((item) => item.p.id)]));

    for (const id of [...selectedIds]) {
      if (!mistakes[id]) selectedIds.delete(id);
    }

    const removeBtn = container.querySelector('#remove-selected');
    if (removeBtn) {
      removeBtn.disabled = selectedIds.size === 0;
      removeBtn.textContent = `移除选中 (${selectedIds.size})`;
    }
    const listHost = container.querySelector('#mistakes-list-host');
    if (listHost) {
      listHost.innerHTML =
        items.length === 0
          ? '<div class="card"><div class="empty-tip">错题集为空，判题失败或手动收藏的题目会出现在这里。</div></div>'
          : GROUPS.filter(({ id }) => grouped[id].length > 0)
              .map(
                ({ id, label, subtitle }) => `
            <section class="card" aria-labelledby="mg-${id}">
              <div class="card-head">
                <div class="card-title-group">
                  <h2 class="card-title" id="mg-${id}">${label}</h2>
                  <p class="card-subtitle">${subtitle}</p>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
                  <span class="pgroup-count">${grouped[id].length} 题</span>
                  ${
                    id === 'overdue' || id === 'today'
                      ? `<button class="btn small primary" type="button" data-review-group="${id}">开始复习</button>`
                      : ''
                  }
                </div>
              </div>
              <div class="pgroup-body">
                ${grouped[id].map((item) => itemHtml(item, id)).join('')}
              </div>
            </section>`
              )
              .join('');
    }
  }

  const unbindTopbar = bindTopbar(container);

  async function onClick(event) {
    const reviewGroupButton = event.target.closest('[data-review-group]');
    if (reviewGroupButton) {
      const ids = lastGroupIds[reviewGroupButton.dataset.reviewGroup] || [];
      if (!ids.length) return;
      try {
        sessionStorage.setItem(sessionKey(REVIEW_QUEUE_KEY), JSON.stringify(ids));
      } catch {
        // ignore
      }
      location.hash = `#/problem/${ids[0]}`;
      return;
    }

    const noteBtn = event.target.closest('[data-note]');
    if (noteBtn) {
      const pid = Number(noteBtn.dataset.note);
      const p = problems.find((item) => item.id === pid);
      const learning = getLearningState().problems[String(pid)] || { mistake: null, review: null };
      if (p) openNoteDrawer(p, learning);
      return;
    }

    const removeButton = event.target.closest('[data-remove]');
    if (removeButton) {
      const pid = Number(removeButton.dataset.remove);
      const p = problems.find((item) => item.id === pid);
      const ok = await confirmDialog({
        title: '移除错题',
        message: `确定从错题集中移除「${p?.title || pid}」吗？`,
        confirmText: '确认移除',
        danger: true,
      });
      if (!ok) return;
      removeMistake(pid);
      selectedIds.delete(pid);
      render();
      return;
    }

    const reviewButton = event.target.closest('[data-review]');
    if (reviewButton) {
      const pid = Number(reviewButton.dataset.pid);
      recordProblemReview(pid, reviewButton.dataset.review === 'pass');
      render();
      return;
    }

    const batchButton = event.target.closest('#remove-selected');
    if (batchButton && selectedIds.size) {
      const ids = [...selectedIds];
      const ok = await confirmDialog({
        title: '批量移除错题',
        message: `确定移除选中的 ${ids.length} 道错题吗？`,
        confirmText: '确认移除',
        danger: true,
      });
      if (!ok) return;
      for (const pid of ids) {
        removeMistake(pid);
        selectedIds.delete(pid);
      }
      render();
      return;
    }
  }

  function onChange(event) {
    const checkbox = event.target.closest('[data-select]');
    if (!checkbox) return;
    const pid = Number(checkbox.dataset.select);
    if (checkbox.checked) selectedIds.add(pid);
    else selectedIds.delete(pid);
    const btn = container.querySelector('#remove-selected');
    if (btn) {
      btn.disabled = selectedIds.size === 0;
      btn.textContent = `移除选中 (${selectedIds.size})`;
    }
  }

  render();
  container.addEventListener('click', onClick);
  container.addEventListener('change', onChange);

  return () => {
    unbindTopbar();
    container.removeEventListener('click', onClick);
    container.removeEventListener('change', onChange);
  };
}
