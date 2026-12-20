import { caseInput, problemSample, compilerLocation, runCustom } from '../../../../judge/engine/index.js';
import { compareAcmOutput } from '../../../../judge/comparators/index.js';
import { syncRecords, recordSampleRun, getCustomInput, saveCustomInput } from '../../services/account.js';
import { CLOCK_SVG } from './icons.js';
import { visualizeWhitespace, whitespaceMismatch, whitespaceNote, diffPair, resultValue } from './diff.js';

export function mountCustomTest(workspace) {
  const {
    problem,
    state,
    session,
    $,
    runBtn,
    runStatus,
    resultsEl,
    resultsHead,
    resultsBody,
    resultEmpty,
    updateResultContext,
    validRoute,
    reportStorage,
  } = workspace;
  // ---------- 自测输入 ----------

  function sampleInput() {
    const sample = problemSample(problem, state.mode);
    return sample ? caseInput(problem, state.mode, sample) : '';
  }

  let customMode;
  let customDirty = false;
  let filledExpected;
  let savedCustom;
  let previewingCase = false;

  function syncCustomTest() {
    if (customMode === state.mode) return;
    customMode = state.mode;
    savedCustom = null;
    previewingCase = false;
    const ta = $('#custom-input');
    const core = state.mode === 'core';
    ta.value = getCustomInput(problem.id, state.mode) || sampleInput();
    setExpected(!core && ta.value === sampleInput() ? problemSample(problem, state.mode).output : undefined);
    $('#custom-restore').hidden = true;
    $('#custom-expected-wrap').hidden = core;
    $('#custom-input-hint').textContent = !core
      ? '标准输入'
      : problem.design
        ? '操作序列（JSON 格式 [操作列表, 参数列表]）'
        : '函数参数（JSON 数组格式）';
    ta.placeholder = core ? '如 ' + sampleInput() : '输入测试数据，或点击右上角「填入样例」';
  }

  function flushCustomInput() {
    clearTimeout(session.customInputTimer);
    if (!customDirty) return;
    if (reportStorage(saveCustomInput(problem.id, state.mode, $('#custom-input').value), '保存自测输入'))
      customDirty = false;
  }

  function scheduleCustomInputSave() {
    customDirty = true;
    savedCustom = null;
    previewingCase = false;
    $('#custom-restore').hidden = true;
    if (filledExpected !== undefined) setExpected(undefined);
    clearTimeout(session.customInputTimer);
    session.customInputTimer = setTimeout(flushCustomInput, 400);
  }

  function renderCustomResult({ res, snapshot, input, expected, elapsedMs }, { focus = true } = {}) {
    session.lastCustomRun = { res, snapshot, input, expected, elapsedMs };
    session.lastSubmission = null;
    updateResultContext();
    resultEmpty.hidden = true;
    resultsEl.hidden = false;
    resultsHead.className = 'verdict-banner';
    const wsOn = snapshot.mode === 'acm' && $('#custom-ws-toggle').checked;
    const hasExpected = expected !== undefined;
    const passed =
      !hasExpected || res.error
        ? undefined
        : snapshot.mode === 'core'
          ? res.pass
          : compareAcmOutput(expected, res.output ?? '', problem.numericTolerance ?? null);

    let bannerCls = 'info';
    let bannerTitle = '自测完成';
    if (res.error) {
      bannerCls = 'fail';
      bannerTitle = '自测运行错误' + (res.errorLine ? `（第 ${res.errorLine} 行）` : '');
    } else if (passed === true) {
      bannerCls = 'pass';
      bannerTitle = '自测通过';
    } else if (passed === false) {
      bannerCls = 'fail';
      bannerTitle = '与期望输出不一致';
    }
    const runMsMeta =
      typeof elapsedMs === 'number'
        ? `<span class="verdict-metric tabular">${CLOCK_SVG} 运行时间 <strong>${elapsedMs}ms</strong></span>`
        : '';
    resultsHead.classList.add(bannerCls);
    resultsHead.innerHTML = `
      <div class="verdict-left">
        <span class="verdict-title">${bannerTitle}</span>
        ${runMsMeta}
      </div>
      <button type="button" class="btn small ghost" id="edit-custom-input-btn">修改自测输入</button>
    `;

    let expectedHtml;
    let gotHtml;
    if (passed === false) {
      const output = res.output ?? '';
      const d = diffPair(expected, output, wsOn || whitespaceMismatch(expected, output));
      expectedHtml = d.expectedHtml;
      gotHtml = d.gotHtml;
    } else if (wsOn) {
      if (hasExpected) expectedHtml = visualizeWhitespace(expected);
      gotHtml = visualizeWhitespace(res.output ?? '');
    }

    const rows = [
      resultValue('自测输入', input),
      hasExpected ? resultValue('预期输出', expected, expectedHtml) : '',
      !res.error || res.output ? resultValue('实际输出', res.output ?? '', gotHtml) : '',
      res.stdout && snapshot.mode === 'core' ? resultValue('控制台', res.stdout) : '',
      res.error ? resultValue('错误信息', res.error) : '',
      hasExpected && snapshot.mode === 'acm' ? whitespaceNote(expected, res.output, passed) : '',
    ].join('');

    resultsBody.innerHTML = `<div class="custom-result-wrap">${rows}</div>`;
    resultsHead.querySelector('#edit-custom-input-btn')?.addEventListener('click', () => {
      workspace.console.setConsoleTab('input', { expand: true });
      $('#custom-input')?.focus();
    });
    workspace.result.bindResultActions({ status: 'sample' });
    if (focus) workspace.result.focusResults();
  }

  function setExpected(value) {
    filledExpected = value;
    $('#custom-expected').value = value ?? '';
  }

  function loadCase(test) {
    if (!test) return;
    flushCustomInput();
    const input = caseInput(problem, state.mode, test);
    const previous = $('#custom-input').value;
    const expected = $('#custom-expected').value;
    if (
      !savedCustom &&
      !previewingCase &&
      (previous !== sampleInput() || (state.mode === 'acm' && filledExpected === undefined))
    ) {
      savedCustom = { input: previous, expected, filledExpected };
    }
    previewingCase = test !== problemSample(problem, state.mode);
    $('#custom-restore').hidden =
      !savedCustom ||
      (savedCustom.input === input && (state.mode !== 'acm' || savedCustom.expected === test.output));
    $('#custom-input').value = input;
    setExpected(state.mode === 'acm' ? test.output : undefined);
    workspace.console.setConsoleTab('input');
    $('#custom-input').focus({ preventScroll: true });
  }

  async function runCustomTest() {
    if ($('#custom-run').disabled || state.running || !session.editor) return;
    workspace.debug.stopDebug();
    workspace.draft.cancelSyntaxCheck();
    workspace.draft.flushDraft();
    flushCustomInput();
    const input = $('#custom-input').value;
    const expected = state.mode === 'acm' ? $('#custom-expected').value || filledExpected : undefined;
    const snapshot = Object.freeze({
      code: session.editor.getValue(),
      problem,
      mode: state.mode,
      lang: state.lang,
      nodeStdio: !workspace.draft.legacyInput(),
      fromCase: previewingCase,
    });
    if (snapshot.mode === 'core' && !input.trim()) {
      renderCustomResult({
        res: { error: '请填写函数参数（JSON 数组格式）' },
        snapshot,
        input,
        expected,
        elapsedMs: null,
      });
      return;
    }
    const token = ++session.customToken;
    $('#custom-run').disabled = true;
    runBtn.disabled = true;
    runStatus.textContent = '自测运行中…';
    const t0 = performance.now();
    try {
      const res = await runCustom({
        ...snapshot,
        input,
        exam: state.judgeMode === 'exam',
        onStatus: stage => {
          if (!validRoute(token, session.customToken)) return;
          const msg =
            stage === 'loading'
              ? '加载 Python 环境中…'
              : stage === 'compiling'
                ? `${compilerLocation}编译运行中…`
                : '运行中…';
          runStatus.textContent = msg;
        },
      });
      if (!validRoute(token, session.customToken)) return;
      if (state.judgeMode === 'exam' && snapshot.fromCase) return;
      if (session.editor?.getValue() === snapshot.code) {
        if (res.errorLine) session.editor.setError(res.errorLine, res.error);
        else session.editor.clearError();
      }
      const elapsedMs =
        typeof res.timeMs === 'number' ? res.timeMs : Math.max(1, Math.round(performance.now() - t0));
      const known = state.judgeMode === 'exam' && input !== sampleInput() ? undefined : res.expected;
      renderCustomResult({ res, snapshot, input, expected: expected ?? known, elapsedMs });
      reportStorage(recordSampleRun(problem.id, snapshot.mode, { lang: snapshot.lang }), '保存运行记录');
      if (state.consoleTab === 'history') workspace.history.renderProblemHistory();
      syncRecords().catch(() => {});
    } catch (err) {
      if (!validRoute(token, session.customToken)) return;
      renderCustomResult({ res: { error: String(err) }, snapshot, input, expected, elapsedMs: null });
    } finally {
      if (validRoute(token, session.customToken)) {
        $('#custom-run').disabled = false;
        runBtn.disabled = false;
        runStatus.textContent = '';
      }
    }
  }

  $('#custom-run').addEventListener('click', runCustomTest);
  $('#custom-input').addEventListener('input', scheduleCustomInputSave);
  $('#custom-ws-toggle').addEventListener('change', () => {
    if (session.lastCustomRun && !resultsEl.hidden)
      renderCustomResult(session.lastCustomRun, { focus: false });
  });
  $('#custom-expected').addEventListener('input', () => {
    filledExpected = undefined;
  });
  $('#custom-sample').addEventListener('click', () => loadCase(problemSample(problem, state.mode)));
  function restoreCustomInput() {
    if (!savedCustom) {
      customMode = undefined;
      syncCustomTest();
      return;
    }
    $('#custom-input').value = savedCustom.input;
    $('#custom-expected').value = savedCustom.expected;
    filledExpected = savedCustom.filledExpected;
    savedCustom = null;
    previewingCase = false;
    $('#custom-restore').hidden = true;
  }
  $('#custom-restore').addEventListener('click', () => {
    restoreCustomInput();
    $('#custom-input').focus({ preventScroll: true });
  });

  return {
    sampleInput,
    get previewingCase() {
      return previewingCase;
    },
    syncCustomTest,
    flushCustomInput,
    loadCase,
    restoreCustomInput,
  };
}
