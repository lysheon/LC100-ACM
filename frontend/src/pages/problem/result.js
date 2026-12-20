import { CLOCK_SVG, SHIELD_SVG } from './icons.js';
import { escapeHtml } from './format.js';
import { whitespaceMismatch, whitespaceNote, diffPair, resultValue } from './diff.js';

export function mountResult(workspace) {
  const {
    problem,
    state,
    session,
    $,
    resultsEl,
    resultsHead,
    resultsBody,
    resultEmpty,
    consoleBody,
    updateResultContext,
  } = workspace;
  function bindResultActions(verdict) {
    workspace.review.bindReviewBanner();
    if (!['fail', 'compileError', 'timeout'].includes(verdict.status) || $('#write-summary')) return;
    const write = document.createElement('button');
    write.id = 'write-summary';
    write.className = 'btn small';
    write.type = 'button';
    write.textContent = '写总结';
    resultsHead.append(write);
    write.addEventListener('click', () => {
      workspace.mobile.showMobileTab('problem');
      $('#content-tab-summary').click();
      $('#problem-summary').focus();
    });
  }

  function focusResults() {
    workspace.console.setConsoleTab('result', { expand: true });
    if (workspace.mobile.mobileMedia.matches) workspace.mobile.showMobileTab('result');
    consoleBody.scrollTop = 0;
  }

  function renderVerdict(verdict, snapshot, { focus = true } = {}) {
    if (session.lastSubmission?.verdict !== verdict) session.lastSubmission = { verdict, snapshot };
    const { lang: runLang, assisted } = snapshot;
    session.lastCustomRun = null;
    const markEditor = updateResultContext() && focus;
    resultEmpty.hidden = true;
    resultsEl.hidden = false;
    resultsHead.className = 'verdict-banner';
    if (verdict.status === 'unavailable') {
      if (markEditor) session.editor?.clearError();
      resultsHead.classList.add('warn');
      resultsHead.innerHTML = '<span class="verdict-title">判题环境不可用</span>';
      resultsBody.innerHTML = resultValue('提示', verdict.error);
      if (focus) focusResults();
      return;
    }
    if (verdict.status === 'compileError') {
      resultsHead.classList.add('fail');
      resultsHead.innerHTML = `<span class="verdict-title">编译 / 运行错误${verdict.errorLine ? `（第 ${verdict.errorLine} 行）` : ''}</span>`;
      resultsBody.innerHTML =
        resultValue('错误信息', verdict.error) +
        (verdict.rawError
          ? `<details class="raw-error-wrap"><summary>原始错误堆栈</summary><pre class="raw-error">${escapeHtml(verdict.rawError)}</pre></details>`
          : '');
      if (markEditor && session.editor && verdict.errorLine)
        session.editor.setError(verdict.errorLine, verdict.error);
      bindResultActions(verdict);
      if (focus) focusResults();
      return;
    }
    if (markEditor) session.editor?.clearError();
    if (verdict.status === 'timeout') {
      const message = verdict.loading
        ? 'Python 运行环境加载超时，请检查网络后重试。'
        : runLang === 'python'
          ? '代码执行超时，可能存在死循环。Python 运行环境已自动重置。'
          : '代码执行超时，可能存在死循环。';
      resultsHead.classList.add('fail');
      resultsHead.innerHTML = '<span class="verdict-title">执行超时</span>';
      resultsBody.innerHTML = resultValue('错误信息', message);
      bindResultActions(verdict);
      if (focus) focusResults();
      return;
    }
    const passed = verdict.cases.filter(c => c.pass).length;
    const total = verdict.cases.length;
    const passPct = total ? Math.round((passed / total) * 100) : 0;
    const isExam = state.judgeMode === 'exam';
    let timeMeta = '';
    if (verdict.status === 'pass') {
      workspace.timer.pause();
      if (workspace.timer.seconds > 0) {
        const m = String(Math.floor(workspace.timer.seconds / 60)).padStart(2, '0');
        const s = String(workspace.timer.seconds % 60).padStart(2, '0');
        timeMeta = `<span class="verdict-metric">做题用时 <strong>${m}:${s}</strong></span>`;
      }
    }
    const runMsMeta =
      typeof verdict.totalTimeMs === 'number'
        ? `<span class="verdict-metric tabular">${CLOCK_SVG} 运行时间 <strong>${verdict.totalTimeMs}ms</strong></span>`
        : '';
    const continueLink = workspace.navigation.next
      ? `<a class="btn small primary result-next" href="${workspace.navigation.problemHref(workspace.navigation.next.id)}">${workspace.navigation.navigation.review ? '下一道错题' : '下一题'} →</a>`
      : workspace.navigation.navigation.review
        ? '<a class="btn small result-next" href="#/mistakes">返回错题集</a>'
        : '';
    const nextLink = verdict.status === 'pass' || workspace.navigation.navigation.review ? continueLink : '';
    resultsHead.classList.add(verdict.status === 'pass' ? 'pass' : 'fail');
    const firstFail = verdict.cases.find(c => !c.pass);
    const reason = firstFail?.error ? (/超时/.test(firstFail.error) ? '执行超时' : '运行错误') : '答案错误';
    const failHeadline = isExam
      ? `${reason} · 通过 ${passed}/${total} (${passPct}%)`
      : `${reason} (${passed}/${total})`;
    resultsHead.innerHTML = `
      <div class="verdict-left">
        <span class="verdict-title">${verdict.status === 'pass' ? `全部通过 (${total}/${total})` : failHeadline}</span>
        ${runMsMeta}
        ${timeMeta}
      </div>
      ${nextLink}
    `;

    const caseCard = c => {
      let expectedHtml;
      let gotHtml;
      if (!c.pass && c.got !== undefined && c.expected !== undefined) {
        const diff = diffPair(
          c.expected,
          c.got,
          state.mode === 'acm' && whitespaceMismatch(c.expected, c.got),
        );
        expectedHtml = diff.expectedHtml;
        gotHtml = diff.gotHtml;
      }
      const errorBadge = c.errorType ? `<span class="error-badge">${escapeHtml(c.errorType)}</span>` : '';
      const rawError = c.rawError
        ? `<details class="raw-error-wrap"><summary>原始错误堆栈</summary><pre class="raw-error">${escapeHtml(c.rawError)}</pre></details>`
        : '';
      const stdout = c.stdout ? resultValue('控制台', c.stdout) : '';
      return `<div class="case ${c.pass ? 'pass' : 'fail'}">
        ${errorBadge}
        ${c.error ? resultValue('错误信息', c.error) : ''}
        ${resultValue('输入', c.input)}
        ${resultValue('预期输出', c.expected, expectedHtml)}
        ${c.got !== undefined ? resultValue('实际输出', c.got, gotHtml) : ''}
        ${state.mode === 'acm' && !c.error ? whitespaceNote(c.expected, c.got, c.pass) : ''}
        ${stdout}
        ${rawError}
      </div>`;
    };

    if (isExam && verdict.status === 'fail') {
      const firstFailNote = firstFail
        ? `第 ${firstFail.index + 1} 组用例未通过${firstFail.errorType ? `（${escapeHtml(firstFail.errorType)}）` : ''}`
        : '';
      const examCard = `
        <div class="exam-hidden-card">
          <div class="exam-hidden-head">
            ${SHIELD_SVG}
            <strong>考试模式已隐藏未通过用例详情</strong>
          </div>
          <p class="exam-hidden-text">共 ${total} 组测试，通过 ${passed} 组（${passPct}%）${firstFailNote ? ` · ${firstFailNote}` : ''}。可切换到「自测输入」自行构造边界数据排查，或切回「练习模式」查看失败用例。</p>
          <div class="exam-hidden-actions">
            <button type="button" class="btn small" id="exam-goto-input">去自测输入排查</button>
            <button type="button" class="btn small ghost" id="exam-switch-practice">切回练习模式查看</button>
          </div>
        </div>`;
      resultsBody.innerHTML = workspace.review.reviewBannerHtml(verdict, assisted) + examCard;
      resultsBody.querySelector('#exam-goto-input')?.addEventListener('click', () => {
        workspace.console.setConsoleTab('input', { expand: true });
        $('#custom-input')?.focus();
      });
      resultsBody.querySelector('#exam-switch-practice')?.addEventListener('click', () => {
        workspace.console.setJudgeMode('practice');
      });
    } else {
      const cases = verdict.cases;
      const buttons = cases
        .map(
          (c, i) =>
            `<button type="button" role="tab" id="case-tab-${i}" data-case="${i}" title="用例 ${c.index + 1}${typeof c.timeMs === 'number' ? ` · ${c.timeMs} ms` : ''}" class="case-tab ${c.pass ? 'pass' : 'fail'}" aria-controls="case-detail" aria-label="用例 ${c.index + 1} ${c.pass ? '通过' : '未通过'}">${c.pass ? '✓' : '×'} ${c.index + 1}</button>`,
        )
        .join('');
      const review = workspace.review.reviewBannerHtml(verdict, assisted);
      resultsBody.innerHTML =
        (workspace.navigation.navigation.review ? review : '') +
        `
        <div class="case-bar">
          <div class="case-tabs" role="tablist" aria-label="测试用例">${buttons}</div>
          <button type="button" class="btn small ghost" id="case-to-input" title="将当前用例填入自测输入"${isExam ? ' hidden' : ''}>转到自测</button>
        </div>
        <div id="case-detail" role="tabpanel" tabindex="0"></div>` +
        (workspace.navigation.navigation.review ? '' : review);
      const tabs = $('.case-tabs');
      const pills = Array.from(tabs.children);
      const detail = $('#case-detail');
      let selected;
      const selectCase = (i, focusTab = false) => {
        if (!cases[i]) return;
        selected = cases[i];
        pills.forEach((button, index) => {
          button.setAttribute('aria-selected', String(index === i));
          button.tabIndex = index === i ? 0 : -1;
        });
        const pill = pills[i];
        if (focusTab) pill.focus({ preventScroll: true });
        const left = pill.offsetLeft - tabs.scrollLeft;
        const right = left + pill.offsetWidth - tabs.clientWidth;
        tabs.scrollLeft += Math.min(0, left) || Math.max(0, right);
        detail.setAttribute('aria-labelledby', pill.id);
        detail.innerHTML = caseCard(selected);
      };
      selectCase(firstFail ? cases.indexOf(firstFail) : 0);
      tabs.addEventListener('click', e => {
        const button = e.target.closest('[data-case]');
        if (button) selectCase(Number(button.dataset.case));
      });
      tabs.addEventListener('keydown', e => {
        const i = pills.indexOf(e.target);
        if (i < 0) return;
        const count = pills.length;
        const index = {
          ArrowLeft: (i + count - 1) % count,
          ArrowRight: (i + 1) % count,
          Home: 0,
          End: count - 1,
        }[e.key];
        if (index === undefined) return;
        e.preventDefault();
        selectCase(index, true);
      });
      $('#case-to-input').addEventListener('click', () => {
        const tests = state.mode === 'acm' ? problem.acmTests : problem.tests;
        workspace.customTest.loadCase(tests[selected.index]);
      });
    }
    if (markEditor && verdict.status === 'fail' && verdict.errorLine && session.editor) {
      const failing = verdict.cases.find(c => !c.pass && c.errorLine);
      session.editor.setError(verdict.errorLine, failing ? failing.error : '此行出错');
    }
    bindResultActions(verdict);
    if (focus) focusResults();
  }

  return { bindResultActions, focusResults, renderVerdict };
}
