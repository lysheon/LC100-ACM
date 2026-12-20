import { compilerLocation, judge } from '../../../../judge/engine/index.js';
import { LANG_LABEL } from '../../../../shared/languages.js';
import { syncRecords, recordLearningAttempt } from '../../services/account.js';

export function mountSubmission(workspace) {
  const { problem, state, session, $, runBtn, runStatus, validRoute, reportStorage } = workspace;
  async function run() {
    if (state.running || runBtn.disabled || !session.editor) return;
    workspace.debug.stopDebug();
    workspace.draft.cancelSyntaxCheck();
    workspace.draft.flushDraft();
    const snapshot = Object.freeze({
      code: session.editor.getValue(),
      problem,
      mode: state.mode,
      lang: state.lang,
      assisted: state.assisted,
      nodeStdio: !workspace.draft.legacyInput(),
    });
    const token = ++session.runToken;
    state.running = true;
    runBtn.disabled = true;
    $('#custom-run').disabled = true;
    runStatus.textContent = '判题中…';
    try {
      const verdict = await judge({
        code: snapshot.code,
        problem: snapshot.problem,
        mode: snapshot.mode,
        lang: snapshot.lang,
        nodeStdio: snapshot.nodeStdio,
        onStatus: stage => {
          if (!validRoute(token, session.runToken)) return;
          runStatus.textContent =
            stage === 'loading'
              ? '加载 Python 环境中…'
              : stage === 'compiling'
                ? `${compilerLocation}编译运行 ${LANG_LABEL[snapshot.lang] || snapshot.lang}…`
                : '判题中…';
        },
      });
      if (!validRoute(token, session.runToken)) return;
      workspace.result.renderVerdict(verdict, snapshot);
      if (verdict.status === 'unavailable') return;
      const outcome = verdict.status === 'pass' ? 'pass' : verdict.status === 'fail' ? 'fail' : 'error';
      reportStorage(
        recordLearningAttempt(problem.id, snapshot.mode, outcome, {
          assisted: snapshot.assisted,
          lang: snapshot.lang,
        }),
        '保存学习记录',
      );
      workspace.review.updateMistakeBtn();
      if (state.consoleTab === 'history') workspace.history.renderProblemHistory();
      await syncRecords().catch(() => {});
    } catch (err) {
      if (!validRoute(token, session.runToken)) return;
      workspace.result.renderVerdict({ status: 'compileError', error: String(err), cases: [] }, snapshot);
    } finally {
      if (validRoute(token, session.runToken)) {
        state.running = false;
        runBtn.disabled = false;
        $('#custom-run').disabled = false;
        runStatus.textContent = '';
      }
    }
  }

  return { run };
}
