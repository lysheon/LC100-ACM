import { setJudgeModePref } from './state.js';

export function mountConsole(workspace) {
  const {
    container,
    state,
    session,
    $,
    resultsEl,
    resultEmpty,
    consolePanel,
    consoleBody,
    consoleCollapseBtn,
  } = workspace;
  // ---------- 控制台 Tab 与折叠 ----------

  function setConsoleCollapsed(collapsed) {
    state.consoleCollapsed = Boolean(collapsed);
    consolePanel.classList.toggle('collapsed', state.consoleCollapsed);
    consoleCollapseBtn.setAttribute('aria-expanded', String(!state.consoleCollapsed));
    consoleBody.hidden = state.consoleCollapsed;
    $('.work').classList.toggle('console-closed', state.consoleCollapsed);
    $('#editor-resize').tabIndex = state.consoleCollapsed ? -1 : 0;
    if (!state.consoleCollapsed) workspace.layout.sizeWorkspace();
  }

  function setConsoleTab(tab, { expand = true } = {}) {
    state.consoleTab = tab;
    if (expand && state.consoleCollapsed) setConsoleCollapsed(false);
    container.querySelectorAll('[data-console-tab]').forEach(btn => {
      const selected = btn.dataset.consoleTab === tab;
      btn.tabIndex = selected ? 0 : -1;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });
    for (const name of ['result', 'input', 'history', 'debug']) {
      $(`#console-pane-${name}`).hidden = name !== tab;
    }
    if (tab === 'history') workspace.history.renderProblemHistory();
    consoleBody.scrollTop = 0;
  }

  consoleCollapseBtn.addEventListener('click', () => {
    setConsoleCollapsed(!state.consoleCollapsed);
  });

  $('#console-tabs').addEventListener('click', event => {
    const btn = event.target.closest('[data-console-tab]');
    if (!btn) return;
    setConsoleTab(btn.dataset.consoleTab, { expand: true });
  });

  $('#console-tabs').addEventListener('keydown', event => {
    const buttons = [...container.querySelectorAll('[data-console-tab]:not([hidden])')];
    const target = workspace.mobile.tabDestination(buttons, event);
    if (!target) return;
    setConsoleTab(target.dataset.consoleTab);
    target.focus({ preventScroll: true });
  });

  function setJudgeMode(mode) {
    const nextMode = mode === 'exam' ? 'exam' : 'practice';
    if (state.judgeMode === nextMode) return;
    state.judgeMode = nextMode;
    setJudgeModePref(nextMode);
    if (nextMode === 'exam') {
      // 练习时临时载入的判题数据不能残留在考试输入栏或自测结果里。
      if (workspace.customTest.previewingCase) workspace.customTest.restoreCustomInput();
      if (
        session.lastCustomRun?.snapshot.fromCase ||
        (session.lastCustomRun?.res.expected !== undefined &&
          session.lastCustomRun.input !== workspace.customTest.sampleInput())
      ) {
        session.lastCustomRun = null;
        resultsEl.hidden = true;
        resultEmpty.hidden = false;
      }
    }
    container.querySelectorAll('[data-judge-mode]').forEach(btn => {
      const active = btn.dataset.judgeMode === nextMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (session.lastSubmission?.verdict.status === 'fail' && !resultsEl.hidden) {
      workspace.result.renderVerdict(session.lastSubmission.verdict, session.lastSubmission.snapshot, {
        focus: false,
      });
    }
    const transfer = $('#case-to-input');
    if (transfer) transfer.hidden = nextMode === 'exam';
  }

  $('#judge-mode-seg').addEventListener('click', event => {
    const btn = event.target.closest('[data-judge-mode]');
    if (btn) setJudgeMode(btn.dataset.judgeMode);
  });

  return { setConsoleCollapsed, setConsoleTab, setJudgeMode };
}
