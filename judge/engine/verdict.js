import { compareResult, compareAcmOutput, fmtValue } from '../comparators/index.js';
import { validateResultValue } from '../../shared/judge-contract.js';
import { caseInput } from './cases-ui.js';

function buildVerdict(raw, problem, mode, tests) {
  if (!raw || typeof raw !== 'object') {
    return { status: 'compileError', error: '判题器返回了无效状态', cases: [] };
  }
  if (raw.environmentError) return { status: 'unavailable', error: raw.environmentError, cases: [] };
  if (raw.timeout) {
    return { status: 'timeout', loading: !!raw.loading, cases: [] };
  }
  if (raw.compileError) {
    // 尽量提取出错的行号（Python 报错文本带 "line N"；JS worker 的 onerror 带 lineno，由调用方换算后放进 raw.errorLine；
    // JS harness 与 Python exec 失败也会直接在 raw.errorLine 里给用户代码行号）
    let errorLine = raw.errorLine || null;
    if (!errorLine) {
      const m = String(raw.compileError).match(/line (\d+)/);
      if (m) errorLine = Number(m[1]);
    }
    const verdict = { status: 'compileError', error: raw.compileError, errorLine, cases: [] };
    if (raw.rawError) verdict.rawError = raw.rawError;
    return verdict;
  }
  if (!Array.isArray(raw.results) || raw.results.length !== tests.length) {
    return { status: 'compileError', error: '判题器返回的用例数量无效', cases: [] };
  }
  const cases = raw.results.map((r, i) => {
    const t = tests[i];
    const base = { index: i, pass: false };
    if (typeof r.timeMs === 'number') base.timeMs = r.timeMs;
    base.input = caseInput(problem, mode, t);
    if (mode === 'core') {
      base.expected = fmtValue(t.expected);
    } else {
      base.expected = t.output;
      base.got = r.stdout;
    }
    if (mode === 'core') base.stdout = typeof r.stdout === 'string' ? r.stdout : '';
    if (!r.ok) {
      base.error = r.error;
      base.errorType = r.errorType || null;
      base.errorLine = typeof r.errorLine === 'number' ? r.errorLine : null;
      if (r.rawError) base.rawError = r.rawError;
      if (mode === 'core') base.got = undefined;
      return base;
    }
    if (mode === 'core') {
      const resultError = validateResultValue(r.got);
      if (resultError) {
        base.error = resultError;
        base.errorType = null;
        base.errorLine = null;
        return base;
      }
      base.got = fmtValue(r.got);
      base.pass = compareResult(t.expected, r.got, problem.compare, problem.numericTolerance || 0);
    } else {
      base.pass = compareAcmOutput(t.output, r.stdout, problem.numericTolerance ?? null);
    }
    return base;
  });
  const status = cases.every((c) => c.pass) ? 'pass' : 'fail';
  const verdict = { status, cases };
  const timed = cases.filter((c) => typeof c.timeMs === 'number');
  if (timed.length) verdict.totalTimeMs = timed.reduce((sum, c) => sum + c.timeMs, 0);
  else if (typeof raw.totalTimeMs === 'number') verdict.totalTimeMs = raw.totalTimeMs;
  if (status === 'fail') {
    // 把首个带行号的失败用例（含运行时错误）的行号透出，供视图层定位到编辑器行
    const withLine = cases.find((c) => !c.pass && typeof c.errorLine === 'number');
    verdict.errorLine = withLine ? withLine.errorLine : null;
  }
  return verdict;
}


export { buildVerdict };
