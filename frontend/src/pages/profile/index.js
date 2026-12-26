import { escapeHtml } from '../../utils/html.js';
// 个人看板：解答进度环形图、年度提交热力图与最近通过记录

import {
  accountsAvailable,
  changeAccount,
  changePassword,
  getLearningState,
  getMistakes,
  getProgress,
  problemStatus,
  refreshRecords,
  syncError,
  user,
} from '../../services/account.js';
import { problems } from '../../../../problems/index.js';
import { enhanceSelect } from '../../components/select.js';
import { LANG_LABEL } from '../../../../shared/languages.js';
import { MAX_HISTORY, submissionCount, submissionHistory } from '../../../../shared/records/learning.js';
import { topbarHtml, bindTopbar } from '../../components/topbar.js';
import { mountSubmissionList } from '../../components/submission-list.js';

const problemMap = new Map(problems.map(p => [p.id, p]));
const MODE_LABEL = { core: '核心代码', acm: 'ACM' };
const fullDateFmt = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function relativeTime(ts, now) {
  const diffSec = Math.max(0, Math.floor((now - ts) / 1000));
  if (diffSec < 60) return '刚刚';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min} 分钟前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} 小时前`;
  const day = Math.floor(hour / 24);
  if (day < 30) return `${day} 天前`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month} 个月前`;
  return `${Math.floor(day / 365)} 年前`;
}

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, r, startDeg, sweepDeg) {
  if (sweepDeg <= 0.1) return '';
  const clamped = Math.min(sweepDeg, 359.9);
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, startDeg + clamped);
  const large = clamped > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function buildRingSvg(totals, solved, attemptedCount) {
  const total = Math.max(1, problems.length);
  const totalSolved = solved.easy + solved.medium + solved.hard;
  const cx = 86;
  const cy = 86;
  const r = 68;
  const gap = 7;
  const usable = 270 - gap * 2;
  const bands = [
    { key: 'easy', total: totals.easy, solved: solved.easy },
    { key: 'medium', total: totals.medium, solved: solved.medium },
    { key: 'hard', total: totals.hard, solved: solved.hard },
  ];

  let cursor = 135;
  const paths = [];
  for (const b of bands) {
    const sweep = (usable * b.total) / total;
    paths.push(`<path class="ring-track ring-${b.key}" d="${arcPath(cx, cy, r, cursor, sweep)}" />`);
    if (b.solved > 0 && b.total > 0) {
      const prog = Math.max(2.5, (sweep * b.solved) / b.total);
      paths.push(`<path class="ring-fill ring-${b.key}" d="${arcPath(cx, cy, r, cursor, prog)}" />`);
    }
    cursor += sweep + gap;
  }

  return `
    <div class="profile-ring-wrap">
      <svg class="profile-ring-svg" viewBox="0 0 172 172" aria-label="已解答 ${totalSolved} / ${problems.length} 题">
        ${paths.join('')}
      </svg>
      <div class="profile-ring-center">
        <div class="profile-ring-num tabular"><strong>${totalSolved}</strong><span>/${problems.length}</span></div>
        <div class="profile-ring-label"><span class="ok">✓</span> 已解答</div>
      </div>
      <div class="profile-ring-attempt tabular">${attemptedCount} 尝试中</div>
    </div>`;
}

function heatLevel(count) {
  if (!count) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function computeStats() {
  const progress = getProgress();
  const learning = getLearningState();
  const mistakes = getMistakes();

  const totals = { easy: 0, medium: 0, hard: 0 };
  const solved = { easy: 0, medium: 0, hard: 0 };
  let attemptedCount = 0;

  for (const p of problems) {
    totals[p.difficulty] += 1;
    const st = problemStatus(p.id, progress);
    if (st === 'solved') solved[p.difficulty] += 1;
    else if (st === 'attempted') attemptedCount += 1;
  }

  const byDay = new Map();
  const passedList = [];
  const judgeList = [];
  const years = new Set([new Date().getFullYear()]);
  let totalSubmissions = 0;
  let totalPasses = 0;

  for (const [rawId, entry] of Object.entries(learning.problems || {})) {
    const id = Number(rawId);
    const history = submissionHistory(entry);
    totalSubmissions += submissionCount(entry, history);
    for (const h of history) {
      const isPass = h.outcome === 'pass';
      if (isPass) totalPasses += 1;

      const d = new Date(h.at);
      if (Number.isFinite(d.getTime())) {
        years.add(d.getFullYear());
        const key = dayKey(d);
        const rec = byDay.get(key) || { total: 0, pass: 0 };
        rec.total += 1;
        if (isPass) rec.pass += 1;
        byDay.set(key, rec);
      }

      const item = { ...h, problemId: id };
      judgeList.push(item);
      if (isPass) passedList.push(item);
    }
  }

  passedList.sort((a, b) => b.at - a.at);
  judgeList.sort((a, b) => b.at - a.at);

  const sortedYears = [...years].sort((a, b) => b - a);
  return {
    totals,
    solved,
    attemptedCount,
    mistakeCount: Object.keys(mistakes).length,
    totalSubmissions,
    totalPasses,
    byDay,
    passedList,
    judgeList,
    sortedYears,
  };
}

function buildHeatmapData(byDay, rangeKey) {
  const today = startOfDay(new Date());
  let startDate;
  let endDate;
  if (rangeKey === 'rolling') {
    endDate = today;
    startDate = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
    startDate.setDate(startDate.getDate() + 1);
  } else {
    const year = Number(rangeKey) || today.getFullYear();
    startDate = new Date(year, 0, 1);
    endDate = new Date(year, 11, 31);
  }

  let rangeSubmissions = 0;
  let rangePasses = 0;
  let activeDays = 0;
  let maxStreak = 0;
  let runStreak = 0;

  const months = [];
  let curMonthKey = '';
  let curMonth = null;

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const mKey = `${d.getFullYear()}-${d.getMonth()}`;
    if (mKey !== curMonthKey) {
      curMonthKey = mKey;
      curMonth = {
        label: `${d.getMonth() + 1}月`,
        leadBlanks: d.getDay(),
        days: [],
      };
      months.push(curMonth);
    }
    const key = dayKey(d);
    const rec = byDay.get(key) || { total: 0, pass: 0 };
    if (rec.total > 0) {
      rangeSubmissions += rec.total;
      rangePasses += rec.pass;
      activeDays += 1;
      runStreak += 1;
      if (runStreak > maxStreak) maxStreak = runStreak;
    } else {
      runStreak = 0;
    }
    curMonth.days.push({ key, total: rec.total, pass: rec.pass, level: heatLevel(rec.total) });
  }

  // 当前连续提交天数：从今天（若今天未提交则从昨天）向前连续统计
  let currentStreak = 0;
  const cursor = new Date(today);
  if (!(byDay.get(dayKey(cursor))?.total > 0)) cursor.setDate(cursor.getDate() - 1);
  while (byDay.get(dayKey(cursor))?.total > 0) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { months, rangeSubmissions, rangePasses, activeDays, currentStreak, maxStreak };
}

function renderHeatmapHtml(hm) {
  return hm.months
    .map(m => {
      const blanks = Array.from(
        { length: m.leadBlanks },
        () => '<span class="hm-blank" aria-hidden="true"></span>',
      ).join('');
      const cells = m.days
        .map(day => {
          const tip = day.total
            ? `${day.key}：提交 ${day.total} 次${day.pass ? `（通过 ${day.pass} 次）` : ''}`
            : `${day.key}：无提交`;
          return `<span role="img" class="hm-cell lv-${day.level}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}"></span>`;
        })
        .join('');
      return `
        <div class="hm-month">
          <div class="hm-grid">${blanks}${cells}</div>
          <span class="hm-month-label">${m.label}</span>
        </div>`;
    })
    .join('');
}

export function renderProfile(container) {
  let stats = computeStats();
  let selectedRange = 'rolling';
  let activeTab = location.hash === '#/profile?tab=submissions' ? 'all' : 'pass';
  let visibleCount = 20;
  let historyList;
  let disposed = false;

  const displayName = user ? user.name : '本地访客';
  const initial = displayName.trim().slice(0, 1).toUpperCase();
  const isLoggedIn = Boolean(accountsAvailable && user);

  container.innerHTML = `
    ${topbarHtml('profile')}
    <div class="page-shell profile-page">
      <div class="profile-top-grid">
        <section class="card profile-solved-card" aria-label="解题进度统计">
          <div class="profile-solved-body" id="profile-solved-body"></div>
        </section>

        <section class="card profile-account-card" aria-label="账号概览">
          <div class="profile-account-head">
            <div class="account-avatar" aria-hidden="true">${escapeHtml(initial)}</div>
            <div class="account-profile-meta">
              <strong>${escapeHtml(displayName)}</strong>
              ${
                isLoggedIn
                  ? `<span class="account-sync-pill${syncError ? ' warn' : ''}" data-sync-pill>${syncError ? '待同步' : '记录已同步'}</span>`
                  : '<span class="account-sync-pill">本地存储</span>'
              }
            </div>
          </div>
          <dl class="account-stats profile-mini-stats" id="profile-mini-stats"></dl>
          <div class="account-alert" role="status" hidden>
            <span data-alert-text></span>
          </div>
          ${
            isLoggedIn
              ? `<details class="account-pwd-box">
                  <summary>修改密码</summary>
                  <form class="account-pwd-form" novalidate>
                    <div class="account-field">
                      <label for="prof-old-pwd">当前密码</label>
                      <input id="prof-old-pwd" name="oldPassword" type="password" autocomplete="current-password" placeholder="输入当前密码" required>
                    </div>
                    <div class="account-field">
                      <label for="prof-new-pwd">新密码</label>
                      <input id="prof-new-pwd" name="newPassword" type="password" autocomplete="new-password" placeholder="输入新密码" required>
                    </div>
                    <div class="account-field">
                      <label for="prof-confirm-pwd">确认新密码</label>
                      <input id="prof-confirm-pwd" name="confirmPassword" type="password" autocomplete="new-password" placeholder="再次输入新密码" required>
                    </div>
                    <div class="account-pwd-foot">
                      <span class="account-pwd-status" data-pwd-status role="status" aria-live="polite"></span>
                      <button type="submit" class="btn small primary">更新密码</button>
                    </div>
                  </form>
                </details>
                <div class="account-buttons">
                  <button type="button" class="btn small" data-retry hidden>重试同步</button>
                  <button type="button" class="btn small ghost" data-logout>退出登录</button>
                </div>`
              : ''
          }
        </section>
      </div>

      <section class="card profile-heatmap-card" aria-label="提交热力图">
        <div class="hm-head">
          <div class="hm-head-left">
            <h2 class="hm-title" id="hm-title"></h2>
            <div class="hm-meta tabular" id="hm-meta"></div>
          </div>
          <div class="hm-head-right">
            <select id="hm-range" aria-label="选择统计时间范围"></select>
          </div>
        </div>
        <div class="hm-scroll" id="hm-scroll">
          <div class="hm-months" id="hm-months"></div>
        </div>
        <div class="hm-legend" aria-hidden="true">
          <span>少</span>
          <span class="hm-cell lv-0"></span>
          <span class="hm-cell lv-1"></span>
          <span class="hm-cell lv-2"></span>
          <span class="hm-cell lv-3"></span>
          <span class="hm-cell lv-4"></span>
          <span>多</span>
        </div>
      </section>

      <section class="card profile-recent-card" aria-label="最近通过与提交历史">
        <div class="profile-recent-head">
          <div class="profile-recent-tabs" role="tablist" aria-label="提交列表切换">
            <button type="button" role="tab" data-recent-tab="pass" aria-selected="true" class="active">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m9 12 2 2 4-4"/></svg>
              <span>最近通过</span>
              <span class="profile-tab-count tabular" id="tab-count-pass">0</span>
            </button>
            <button type="button" role="tab" data-recent-tab="all" aria-selected="false">
              <span>提交历史</span>
              <span class="profile-tab-count tabular" id="tab-count-all">0</span>
            </button>
          </div>
        </div>
        <div class="profile-recent-list" id="profile-recent-list"></div>
        <div id="profile-submissions" hidden></div>
      </section>
    </div>
  `;

  const unbindTopbar = bindTopbar(container);
  const $ = sel => container.querySelector(sel);

  function renderSolvedCard() {
    $('#profile-solved-body').innerHTML = `
      ${buildRingSvg(stats.totals, stats.solved, stats.attemptedCount)}
      <div class="profile-diff-list">
        <div class="profile-diff-box easy">
          <span class="profile-diff-name">简单</span>
          <strong class="tabular">${stats.solved.easy}<span>/${stats.totals.easy}</span></strong>
        </div>
        <div class="profile-diff-box medium">
          <span class="profile-diff-name">中等</span>
          <strong class="tabular">${stats.solved.medium}<span>/${stats.totals.medium}</span></strong>
        </div>
        <div class="profile-diff-box hard">
          <span class="profile-diff-name">困难</span>
          <strong class="tabular">${stats.solved.hard}<span>/${stats.totals.hard}</span></strong>
        </div>
      </div>
    `;
    $('#profile-mini-stats').innerHTML = `
      <div title="核心代码和 ACM 正式提交，不含自测与复习确认"><dt>累计提交</dt><dd>${stats.totalSubmissions}</dd></div>
      <div title="按保留的判题明细统计，每题最多保留最近 ${MAX_HISTORY} 条记录"><dt>通过记录</dt><dd>${stats.totalPasses}</dd></div>
      <div><dt>错题集</dt><dd>${stats.mistakeCount}</dd></div>
    `;
  }

  const rangeSelect = $('#hm-range');
  let customRangeSelect = null;

  function populateRangeOptions() {
    rangeSelect.innerHTML =
      '<option value="rolling">过去一年</option>' +
      stats.sortedYears.map(y => `<option value="${y}">${y} 年</option>`).join('');
    rangeSelect.value = selectedRange;
    if (!customRangeSelect) customRangeSelect = enhanceSelect(rangeSelect);
    else customRangeSelect.sync();
  }

  function renderHeatmap() {
    const hm = buildHeatmapData(stats.byDay, selectedRange);
    const label = selectedRange === 'rolling' ? '过去一年' : `${selectedRange} 年`;
    $('#hm-title').innerHTML =
      `${label}共提交 <strong class="tabular">${hm.rangeSubmissions}</strong> 次 <span class="hm-pass-note tabular">· 完成 ${hm.rangePasses} 次</span>`;
    $('#hm-meta').textContent =
      `累计提交天数：${hm.activeDays} · 连续提交：${hm.currentStreak} · 最长连续：${hm.maxStreak}`;
    $('#hm-months').innerHTML = renderHeatmapHtml(hm);
    const scrollEl = $('#hm-scroll');
    if (scrollEl) scrollEl.scrollLeft = scrollEl.scrollWidth;
  }

  function renderRecentList() {
    $('#tab-count-pass').textContent = String(stats.passedList.length);
    $('#tab-count-all').textContent = String(stats.judgeList.length);
    const host = $('#profile-recent-list');
    const history = $('#profile-submissions');
    host.hidden = activeTab !== 'pass';
    history.hidden = activeTab !== 'all';
    if (activeTab === 'all') {
      historyList ??= mountSubmissionList(history, { profile: true });
      historyList.update(
        stats.judgeList.map(item => ({
          ...item,
          title: item.problemId + '. ' + (problemMap.get(item.problemId)?.title ?? '未知题目'),
        })),
      );
      return;
    }
    const list = stats.passedList;
    if (!list.length) {
      host.innerHTML =
        '<div class="empty-tip">还没有通过的题目，去<a class="review-next" href="#/">题库</a>开始刷题吧。</div>';
      return;
    }
    const now = Date.now();
    const shown = list.slice(0, visibleCount);
    const rowsHtml = shown
      .map(item => {
        const p = problemMap.get(item.problemId);
        const title = p ? `${p.id}. ${p.title}` : `题目 #${item.problemId}`;
        const meta = [MODE_LABEL[item.mode], LANG_LABEL[item.lang]].filter(Boolean).join(' · ');
        const exact = fullDateFmt.format(new Date(item.at));
        return `
          <a class="profile-recent-row" href="#/problem/${item.problemId}">
            <span class="profile-recent-title">${escapeHtml(title)}</span>
            <span class="profile-recent-meta">
              ${meta ? `<span class="profile-recent-tag">${escapeHtml(meta)}</span>` : ''}
              <time class="profile-recent-time tabular" title="${escapeHtml(exact)}">${escapeHtml(relativeTime(item.at, now))}</time>
            </span>
          </a>`;
      })
      .join('');
    const moreBtn =
      list.length > visibleCount
        ? `<div class="profile-recent-more"><button type="button" class="btn small" id="profile-show-more">显示更多（剩余 ${list.length - visibleCount} 条）</button></div>`
        : '';
    host.innerHTML = rowsHtml + moreBtn;
    $('#profile-show-more')?.addEventListener('click', () => {
      visibleCount += 20;
      renderRecentList();
    });
  }

  function renderAll() {
    stats = computeStats();
    renderSolvedCard();
    populateRangeOptions();
    renderHeatmap();
    renderRecentList();
  }

  rangeSelect.addEventListener('change', () => {
    selectedRange = rangeSelect.value;
    renderHeatmap();
  });

  container.querySelectorAll('[data-recent-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.recentTab === activeTab);
    btn.setAttribute('aria-selected', String(btn.dataset.recentTab === activeTab));
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.recentTab;
      history.replaceState(null, '', activeTab === 'all' ? '#/profile?tab=submissions' : '#/profile');
      visibleCount = 20;
      container.querySelectorAll('[data-recent-tab]').forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderRecentList();
    });
  });

  const alertBox = $('.account-alert');
  const alertText = $('[data-alert-text]');
  const syncPill = $('[data-sync-pill]');
  const retryBtn = $('[data-retry]');

  const updateSyncUi = () => {
    if (!isLoggedIn) return;
    if (alertText) alertText.textContent = syncError || '';
    if (alertBox) alertBox.hidden = !syncError;
    if (retryBtn) retryBtn.hidden = !syncError;
    if (syncPill) {
      syncPill.textContent = syncError ? '待同步' : '记录已同步';
      syncPill.classList.toggle('warn', Boolean(syncError));
    }
  };

  if (isLoggedIn) {
    updateSyncUi();
    retryBtn?.addEventListener('click', async () => {
      if (await refreshRecords()) {
        if (!disposed) {
          renderAll();
          updateSyncUi();
        }
      }
    });

    const pwdForm = $('.account-pwd-form');
    const pwdStatus = $('[data-pwd-status]');
    const pwdSubmit = pwdForm?.querySelector('[type=submit]');
    const setPwdStatus = (msg, ok = false) => {
      pwdStatus.textContent = msg || '';
      pwdStatus.classList.toggle('ok', ok);
      pwdStatus.classList.toggle('err', Boolean(msg) && !ok);
    };
    pwdForm?.addEventListener('submit', async event => {
      event.preventDefault();
      if (pwdSubmit.disabled) return;
      const oldPwd = pwdForm.elements.oldPassword.value;
      const newPwd = pwdForm.elements.newPassword.value;
      const confirmPwd = pwdForm.elements.confirmPassword.value;
      if (!oldPwd) return setPwdStatus('请输入当前密码');
      if (!newPwd) return setPwdStatus('请输入新密码');
      if (newPwd !== confirmPwd) return setPwdStatus('两次输入的新密码不一致');
      if (newPwd === oldPwd) return setPwdStatus('新密码不能与当前密码相同');
      pwdSubmit.disabled = true;
      pwdSubmit.textContent = '更新中…';
      setPwdStatus('');
      try {
        await changePassword(oldPwd, newPwd);
        pwdForm.reset();
        setPwdStatus('密码已更新，其他设备会话已失效', true);
      } catch (error) {
        setPwdStatus(error.message || '修改失败，请重试');
      } finally {
        pwdSubmit.disabled = false;
        pwdSubmit.textContent = '更新密码';
      }
    });

    const logoutBtn = $('[data-logout]');
    logoutBtn?.addEventListener('click', async () => {
      logoutBtn.disabled = true;
      logoutBtn.textContent = '退出中…';
      try {
        await changeAccount('logout');
      } catch (error) {
        if (alertText) alertText.textContent = error.message || '退出失败';
        if (alertBox) alertBox.hidden = false;
        logoutBtn.disabled = false;
        logoutBtn.textContent = '退出登录';
      }
    });
  }

  const getFingerprint = s =>
    `${s.solved}:${s.totalSubmissions}:${s.totalPasses}:${s.mistakeCount}:${s.judgeList[0]?.at || 0}`;
  renderAll();
  const initialFp = getFingerprint(stats);

  if (isLoggedIn) {
    refreshRecords().then(ok => {
      if (ok && !disposed) {
        const nextStats = computeStats();
        if (getFingerprint(nextStats) !== initialFp) renderAll();
        updateSyncUi();
      }
    });
  }

  const onSync = () => {
    if (!disposed) updateSyncUi();
  };
  window.addEventListener('lc100-sync', onSync);

  return () => {
    disposed = true;
    unbindTopbar();
    customRangeSelect?.();
    window.removeEventListener('lc100-sync', onSync);
  };
}
