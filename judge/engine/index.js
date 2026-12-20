import { runPython } from '../languages/python/index.js';
import { compareResult, fmtValue } from '../comparators/index.js';
import { validateJudgeRequest, validateResultValue } from '../../shared/judge-contract.js';
import { NATIVE_LANGS, isNodeLanguage } from '../../shared/languages.js';
import { designCase } from './cases.js';
import { runStdinProgram, runNativeCore } from './compiled.js';
import { caseInput } from './cases-ui.js';
import { buildVerdict } from './verdict.js';
import { runNode } from '../languages/javascript/index.js';

export { __testing } from './testing.js';
export { isPythonReady, prewarmPython, checkPythonSyntax } from '../languages/python/worker.js';
export { debugPython } from '../languages/python/debugger.js';
export { compilerLocation } from '../runners/transport.js';
export { caseInput, problemSample } from './cases-ui.js';

// 正式提交和自测共用一条执行路径。调用方负责组织用例、决定显示哪些结果。
async function execute({ code, problem, mode, lang, onStatus, nodeStdio }) {
  if (isNodeLanguage(lang)) return runNode(lang, problem, mode, code, onStatus, nodeStdio);
  if (NATIVE_LANGS.has(lang))
    return mode === 'core'
      ? runNativeCore(lang, problem, code, onStatus)
      : runStdinProgram(lang, problem, code, onStatus);
  if (lang === 'python') return runPython(problem, mode, code, onStatus);
  return { compileError: '不支持的判题语言' };
}

export async function judge({ code, problem, mode, lang, onStatus, nodeStdio = true }) {
  const tests = mode === 'core' ? problem.tests : problem.acmTests;
  if (!tests || !tests.length) {
    return { status: 'compileError', error: '该题目缺少测试数据', cases: [] };
  }
  const requestError = validateJudgeRequest(code, tests, mode);
  if (requestError) return { status: 'compileError', error: requestError, cases: [] };
  const raw = await execute({ code, problem, mode, lang, onStatus, nodeStdio });
  return buildVerdict(raw, problem, mode, tests);
}

// ---------- 自测（已知样例按正式规则比对，不计入提交） ----------

// 返回 { output, stdout } 或 { error, stdout }（可能同时有 output+error：ACM 出错时已产生部分输出；
// stdout 为用户代码的打印输出）
export async function runCustom({
  code,
  problem,
  mode,
  lang,
  input,
  onStatus,
  nodeStdio = true,
  exam = false,
}) {
  const rawRequestError = validateJudgeRequest(code, [{ input }], 'acm');
  if (rawRequestError) return { error: rawRequestError, stdout: '' };
  if (mode === 'core') {
    let test;
    try {
      const args = JSON.parse(input);
      if (!Array.isArray(args)) throw new Error('参数必须是最外层为数组的 JSON');
      const arity = problem.tests?.[0]?.args?.length;
      if (!problem.design && Number.isInteger(arity) && args.length !== arity) {
        const hint =
          arity === 1 && Array.isArray(problem.tests[0].args[0])
            ? '单个数组参数还需要外层方括号。请参考「填入样例」。'
            : '请对照「填入样例」检查参数列表。';
        return { error: `本题需要 ${arity} 个参数，当前收到 ${args.length} 个。${hint}`, stdout: '' };
      }
      test = problem.design ? designCase(problem, args) : { args };
    } catch (e) {
      if (problem.design) return { error: '操作序列解析失败：' + e.message, stdout: '' };
      return { error: '参数解析失败：' + e.message + '。请参考本题的「填入样例」。', stdout: '' };
    }
    const cp = { ...problem, tests: [{ ...test, expected: null }] };
    const requestError = validateJudgeRequest(code, cp.tests, 'core');
    if (requestError) return { error: requestError, stdout: '' };
    const raw = await execute({ code, problem: cp, mode, lang, onStatus, nodeStdio });
    if (raw.timeout)
      return {
        error: '执行超时（疑似死循环）' + (lang === 'python' ? '，Python 环境已自动重置' : ''),
        stdout: '',
      };
    if (raw.environmentError || raw.compileError)
      return { error: raw.environmentError || raw.compileError, errorLine: raw.errorLine, stdout: '' };
    const r = raw.results[0];
    if (!r.ok) return { error: r.error, errorLine: r.errorLine, stdout: r.stdout || '' };
    const valueError = validateResultValue(r.got);
    if (valueError) return { error: valueError, stdout: r.stdout || '' };
    const result = { output: fmtValue(r.got), stdout: r.stdout || '', timeMs: r.timeMs };
    const key = caseInput(problem, mode, test);
    // 考试时仅对公开样例显示预期值，普通自定义输入保持只展示运行结果。
    const known = problem.tests.find((t, i) => (!exam || i === 0) && caseInput(problem, mode, t) === key);
    if (known) {
      result.expected = fmtValue(known.expected);
      result.pass = compareResult(known.expected, r.got, problem.compare, problem.numericTolerance || 0);
    }
    return result;
  }
  // ACM 模式：input 直接作为标准输入
  const cp = { ...problem, acmTests: [{ input, output: '' }] };
  const requestError = validateJudgeRequest(code, cp.acmTests, 'acm');
  if (requestError) return { error: requestError, stdout: '' };
  const raw = await execute({ code, problem: cp, mode, lang, onStatus, nodeStdio });
  if (raw.timeout)
    return {
      error: '执行超时（疑似死循环）' + (lang === 'python' ? '，Python 环境已自动重置' : ''),
      stdout: '',
    };
  if (raw.environmentError || raw.compileError)
    return { error: raw.environmentError || raw.compileError, errorLine: raw.errorLine, stdout: '' };
  const r = raw.results[0];
  if (!r.ok) return { error: r.error, errorLine: r.errorLine, output: r.stdout, stdout: r.stdout || '' };
  return { output: r.stdout ?? '', stdout: r.stdout ?? '', timeMs: r.timeMs };
}
