import { compilerLocation, judge } from '../../../../judge/engine/index.js';
import { LANG_LABEL } from '../../../../shared/languages.js';
import { JUDGE_LIMITS, utf8Bytes } from '../../../../shared/judge-contract.js';
import { submissionDetail } from '../../../../shared/records/submissions.js';
import { syncRecords, recordLearningAttempt } from '../../services/account.js';

export function captureSubmission(snapshot, verdict) {
  if (verdict.status === 'unavailable' || utf8Bytes(snapshot.code) > JUDGE_LIMITS.codeBytes) return undefined;
  const cases = verdict.cases || [];
  const first = cases.find(item => !item.pass);
  let status = verdict.status;
  if (status === 'fail') {
    status = !first?.error
      ? 'wrongAnswer'
      : /超时|timed? out/i.test(first.error)
        ? 'timeout'
        : 'runtimeError';
  }
  const meta = {
    id: crypto.randomUUID(),
    status,
    passed: cases.filter(item => item.pass).length,
    total: cases.length,
    timeMs: verdict.totalTimeMs,
    legacyInput: !snapshot.nodeStdio,
    exam: snapshot.exam,
  };
  const detail = submissionDetail(
    {
      code: snapshot.code,
      error: verdict.error || first?.error,
      errorLine: first?.errorLine ?? verdict.errorLine,
      input: first?.input,
      expected: first?.expected,
      actual: first?.got,
    },
    meta,
  );
  return { ...meta, ...detail };
}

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
      at: Date.now(),
      exam: state.judgeMode === 'exam',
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
      // 切题或切语言后，仍把判题结果写入原题，禁止旧请求改动新页面。
      const active = validRoute(token, session.runToken);
      if (active) workspace.result.renderVerdict(verdict, snapshot);
      if (verdict.status === 'unavailable' || verdict.loading) return;
      const outcome = verdict.status === 'pass' ? 'pass' : verdict.status === 'fail' ? 'fail' : 'error';
      let saved;
      try {
        saved = recordLearningAttempt(problem.id, snapshot.mode, outcome, {
          assisted: snapshot.assisted,
          lang: snapshot.lang,
          at: snapshot.at,
          submission: captureSubmission(snapshot, verdict),
        });
      } catch (error) {
        // 存储异常不能把已经通过的结果显示为编译错误。
        saved = { ok: false, error };
      }
      if (active) {
        reportStorage(saved, '保存提交历史');
        workspace.review.updateMistakeBtn();
      }
      if (!session.disposed && (state.consoleTab === 'history' || state.tab === 'submissions'))
        workspace.history.renderProblemHistory();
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
