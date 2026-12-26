import { isNodeLanguage } from '../../../../shared/languages.js';
import { editorDraft } from '../../../../judge/engine/templates.js';
import { getDraft, stageDraft, flushDrafts } from '../../services/account.js';

export function mountDraft(workspace) {
  const { problem, state, session, $, runBtn, runStatus, resultsEl, resultEmpty, reportStorage } = workspace;
  // ---------- 代码与草稿 ----------

  function legacyInput() {
    return session.draftTarget === 'acm' && isNodeLanguage(state.lang);
  }

  function initialCode(reset = false, draft = null) {
    const { target, code } =
      draft ?? editorDraft(problem, state.mode, state.lang, reset ? () => null : getDraft);
    session.draftTarget = target;
    $('#legacy-input').hidden = !legacyInput();
    return code;
  }

  function stageCurrentDraft(code = session.editor?.getValue()) {
    if (code === undefined) return true;
    return reportStorage(stageDraft(problem.id, session.draftTarget, state.lang, code), '暂存草稿');
  }

  function flushDraft() {
    clearTimeout(session.draftTimer);
    session.draftTimer = null;
    // 输入事件已暂存实际修改。离开页面时不能用旧标签页的编辑器内容覆盖已同步的草稿。
    return reportStorage(flushDrafts(), '保存草稿');
  }

  function loadEditorDraft(code) {
    session.replacingDraft = true;
    try {
      session.editor.setLanguage(state.lang, legacyInput());
      session.editor.setValue(code);
    } finally {
      session.replacingDraft = false;
    }
  }

  function cancelSyntaxCheck() {
    session.syntaxToken += 1;
    clearTimeout(session.syntaxTimer);
    session.syntaxTimer = null;
  }

  function invalidateAsync({ clearResults = true } = {}) {
    session.runToken += 1;
    session.customToken += 1;
    cancelSyntaxCheck();
    state.running = false;
    runBtn.disabled = false;
    $('#custom-run').disabled = false;
    runStatus.textContent = '';
    if (clearResults) {
      session.lastSubmission = null;
      session.lastCustomRun = null;
      resultsEl.hidden = true;
      resultEmpty.hidden = false;
    }
    session.editor?.clearError();
    workspace.debug.stopDebug();
  }

  return {
    legacyInput,
    initialCode,
    stageCurrentDraft,
    flushDraft,
    loadEditorDraft,
    cancelSyntaxCheck,
    invalidateAsync,
  };
}
