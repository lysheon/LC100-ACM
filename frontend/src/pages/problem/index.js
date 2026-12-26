import { isPythonReady, prewarmPython, checkPythonSyntax } from '../../../../judge/engine/index.js';
import { createEditor } from '../../editor/index.js';
import { enhanceSelect } from '../../components/select.js';
import { bindTopbar } from '../../components/topbar.js';
import { flushDrafts } from '../../services/account.js';

import { createState, createSession } from './state.js';
import { renderMarkup } from './markup.js';
import { mountMobile } from './mobile.js';
import { mountConsole } from './console.js';
import { mountHistory } from './history.js';
import { mountDraft } from './draft.js';
import { mountDebugger } from './debugger.js';
import { mountCustomTest } from './custom-test.js';
import { mountSolution } from './solution.js';
import { mountDescription } from './description.js';
import { mountNavigation } from './navigation.js';
import { mountReview } from './review.js';
import { mountResult } from './result.js';
import { mountSubmission } from './submission.js';
import { mountControls } from './controls.js';
import { mountTimer } from './timer.js';
import { mountKeyboard } from './keyboard.js';
import { mountLayout } from './layout.js';
export function renderProblem(container, problem) {
  container.classList.add('app-wide');

  const { state, modeKey } = createState(problem);
  const session = createSession();
  renderMarkup(container, problem, state);
  const unbindTopbar = bindTopbar(container);
  const $ = sel => container.querySelector(sel);
  const panelBody = $('#panel-body');
  const runBtn = $('#run-btn');
  const runStatus = $('#run-status');
  const resultsEl = $('#results');
  const resultsHead = $('#results-head');
  const resultsBody = $('#results-body');
  const resultEmpty = $('#result-empty');
  const storageWarning = $('#storage-warning');
  const consolePanel = $('#console-panel');
  const consoleBody = $('#console-body');
  const resultStale = $('#result-stale');

  function updateResultContext(code = session.editor?.getValue()) {
    const snapshot = session.lastSubmission?.snapshot ?? session.lastCustomRun?.snapshot;
    const current = !snapshot || snapshot.code === code;
    if (resultStale.hidden !== current) resultStale.hidden = current;
    return current;
  }
  const consoleCollapseBtn = $('#console-collapse-btn');

  function validRoute(token, currentToken) {
    return !session.disposed && location.hash === session.routeAtMount && token === currentToken;
  }

  function reportStorage(result, action = '保存') {
    if (result && result.ok) return true;
    const detail = result?.error?.message || '浏览器存储不可用';
    storageWarning.hidden = false;
    storageWarning.textContent = `${action}失败：${detail}。请复制代码到安全位置后再离开页面。`;
    return false;
  }

  const workspace = {
    container,
    problem,
    state,
    modeKey,
    session,
    $,
    panelBody,
    runBtn,
    runStatus,
    resultsEl,
    resultsHead,
    resultsBody,
    resultEmpty,
    consolePanel,
    consoleBody,
    updateResultContext,
    consoleCollapseBtn,
    validRoute,
    reportStorage,
  };
  workspace.mobile = mountMobile(workspace);
  workspace.console = mountConsole(workspace);
  workspace.history = mountHistory(workspace);
  workspace.draft = mountDraft(workspace);
  workspace.debug = mountDebugger(workspace);
  workspace.customTest = mountCustomTest(workspace);
  workspace.solution = mountSolution(workspace);
  workspace.description = mountDescription(workspace);
  workspace.navigation = mountNavigation(workspace);
  workspace.review = mountReview(workspace);
  workspace.result = mountResult(workspace);
  workspace.submission = mountSubmission(workspace);
  workspace.controls = mountControls(workspace);
  workspace.timer = mountTimer(workspace);
  workspace.keyboard = mountKeyboard(workspace);
  workspace.layout = mountLayout(workspace);
  // ---------- 初始化 ----------

  workspace.description.renderPanel();
  workspace.debug.updateHint();
  workspace.customTest.syncCustomTest();
  workspace.console.setConsoleTab(state.consoleTab, { expand: false });
  workspace.review.updateMistakeBtn();
  workspace.mobile.showMobileTab('problem');
  workspace.controls.syncSelectors();
  const cleanupLanguage = enhanceSelect($('#lang-seg'));

  if (state.lang === 'python' && !isPythonReady()) {
    const scheduleIdle = window.requestIdleCallback || (fn => setTimeout(fn, 1200));
    scheduleIdle(() => {
      if (!session.disposed && state.lang === 'python') prewarmPython();
    });
  }

  const onPageHide = () => {
    workspace.draft.flushDraft();
    workspace.customTest.flushCustomInput();
  };
  window.addEventListener('pagehide', onPageHide);

  createEditor(workspace.layout.editorHost, {
    language: state.lang,
    value: workspace.draft.initialCode(),
    legacyInput: workspace.draft.legacyInput(),
    onChange: value => {
      if (session.replacingDraft || session.disposed) return;
      workspace.debug.onEdit();
      if (!resultsEl.hidden) updateResultContext(value);
      workspace.draft.stageCurrentDraft(value);
      clearTimeout(session.draftTimer);
      session.draftTimer = setTimeout(() => reportStorage(flushDrafts(), '保存草稿'), 400);
      session.editor?.clearError();
      const snapshot = Object.freeze({ code: value, lang: state.lang });
      const token = ++session.syntaxToken;
      clearTimeout(session.syntaxTimer);
      if (snapshot.lang !== 'python' || !isPythonReady()) return;
      session.syntaxTimer = setTimeout(async () => {
        const result = await checkPythonSyntax(snapshot.code);
        if (!validRoute(token, session.syntaxToken) || !session.editor || state.lang !== snapshot.lang)
          return;
        if (result?.ok === false && result.line) {
          session.editor.setError(result.line, result.error, { reveal: false });
        } else session.editor.clearError();
      }, 800);
    },
  }).then(createdEditor => {
    if (session.disposed) {
      createdEditor.dispose();
      return;
    }
    session.editor = createdEditor;
    workspace.history.openFromLink();
    if (!workspace.mobile.mobileMedia.matches || state.mobileTab === 'code') session.editor.layout?.();
  });

  return () => {
    cleanupLanguage();
    unbindTopbar();
    workspace.draft.invalidateAsync();

    workspace.description.dispose();
    workspace.history.dispose();
    workspace.draft.flushDraft();

    workspace.navigation.dispose();
    workspace.customTest.flushCustomInput();
    session.disposed = true;

    workspace.keyboard.dispose();
    window.removeEventListener('pagehide', onPageHide);

    workspace.mobile.dispose();
    workspace.layout.dispose();
    workspace.timer.dispose();
    clearTimeout(session.draftTimer);
    clearTimeout(session.syntaxTimer);
    container.classList.remove('app-wide');
    session.editor?.dispose();
    session.editor = null;
  };
}
