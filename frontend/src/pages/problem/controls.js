import { NODE_DRAFT, starterCode } from '../../../../judge/engine/templates.js';
import { isNodeLanguage } from '../../../../shared/languages.js';
import { confirmDialog } from '../../components/confirm.js';
import { clearDraft, getDraft, setLangPref } from '../../services/account.js';
import { referenceLang } from './state.js';

export function mountControls(workspace) {
  const { container, problem, modeKey, state, session, $, runBtn, reportStorage } = workspace;
  // ---------- 模式 / 语言切换 ----------

  function syncSelectors() {
    container.querySelectorAll('#mode-seg button').forEach(button => {
      const active = button.dataset.mode === state.mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    $('#lang-seg').value = state.lang;
  }

  function switchTarget(draft = null) {
    workspace.draft.invalidateAsync();
    state.solMode = state.mode;
    state.solLang = referenceLang(state.lang);
    syncSelectors();
    if (session.editor) workspace.draft.loadEditorDraft(workspace.draft.initialCode(false, draft));
    workspace.debug.updateHint();
    workspace.customTest.syncCustomTest();
    workspace.description.renderPanel();
  }

  function submissionDraft({ lang, mode, submission }) {
    const node = mode === 'acm' && isNodeLanguage(lang);
    const target = node && !submission.legacyInput ? NODE_DRAFT : mode;
    const current = state.lang === lang && session.draftTarget === target;
    const code = current
      ? session.editor.getValue()
      : (getDraft(problem.id, target, lang) ??
        (submission.legacyInput ? '' : starterCode(problem, mode, lang)));
    return { target, code, current };
  }

  function restoreSubmission(entry, code) {
    if (session.disposed || !session.editor || state.running) return false;
    if (!workspace.draft.flushDraft()) return false;
    const draft = submissionDraft(entry);
    if (!draft.current) {
      workspace.customTest.flushCustomInput();
      state.mode = entry.mode;
      state.lang = entry.lang;
      reportStorage(setLangPref(state.lang), '保存语言偏好');
      try {
        sessionStorage.setItem(modeKey, state.mode);
      } catch {}
      switchTarget(draft);
    } else {
      workspace.draft.invalidateAsync();
    }
    session.editor.replaceCode(code);
    if (!workspace.draft.stageCurrentDraft() || !workspace.draft.flushDraft()) return false;
    workspace.mobile.showMobileTab('code');
    requestAnimationFrame(() => session.editor?.focus());
    return true;
  }

  // ---------- 事件绑定 ----------

  $('#mode-seg').addEventListener('click', event => {
    const mode = event.target.dataset.mode;
    if (!mode || mode === state.mode) return;
    workspace.draft.flushDraft();
    workspace.customTest.flushCustomInput();
    state.mode = mode;
    try {
      sessionStorage.setItem(modeKey, mode);
    } catch {}
    switchTarget();
  });
  $('#lang-seg').addEventListener('change', event => {
    const lang = event.target.value;
    if (!lang || lang === state.lang) return;
    workspace.draft.flushDraft();
    workspace.customTest.flushCustomInput();
    state.lang = lang;
    reportStorage(setLangPref(lang), '保存语言偏好');
    switchTarget();
  });

  $('#legacy-input').addEventListener('click', async () => {
    if (!session.editor || !workspace.draft.legacyInput()) return;
    const ok = await confirmDialog({
      title: '切换为 Node.js 标准输入',
      message: '保留当前代码。切换后不再提供 input 变量，请自行导入 fs 或 readline 并读取输入。',
      confirmText: '切换',
    });
    if (!ok || session.disposed || !workspace.draft.legacyInput() || !workspace.draft.flushDraft()) return;
    workspace.draft.invalidateAsync();
    session.draftTarget = NODE_DRAFT;
    $('#legacy-input').hidden = true;
    session.editor.setLanguage(state.lang);
    if (workspace.draft.stageCurrentDraft()) workspace.draft.flushDraft();
  });
  $('#reset-btn').addEventListener('click', async () => {
    if (!session.editor) return;
    const ok = await confirmDialog({
      title: '重置代码',
      message: '确定重置为初始模板代码吗？当前代码草稿将被清除。',
      confirmText: '确认重置',
      danger: true,
    });
    if (!ok || session.disposed) return;
    workspace.draft.invalidateAsync();
    if (!reportStorage(clearDraft(problem.id, session.draftTarget, state.lang), '清除草稿')) return;
    const code = workspace.draft.initialCode(true);
    workspace.draft.loadEditorDraft(code);
    // 重置 Node.js 草稿时要保留新版键，防止刷新后重新载入旧版 input 代码。
    if (session.draftTarget === NODE_DRAFT && workspace.draft.stageCurrentDraft(code))
      workspace.draft.flushDraft();
  });
  runBtn.addEventListener('click', workspace.submission.run);

  return { syncSelectors, submissionDraft, restoreSubmission };
}
