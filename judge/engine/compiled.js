import { cppCoreSource, parseCppJudgeOutput } from '../languages/cpp/index.js';
import { linePatterns, compileAndRun } from '../runners/transport.js';

async function runStdinProgram(lang, problem, code, onStatus) {
  const inputs = problem.acmTests.map(test => test.input || '');
  const batch = await compileAndRun(lang, code, inputs, onStatus);
  if (!batch.runs) return batch;
  return {
    results: batch.runs.map(run => ({
      ok: !!run.ok,
      stdout: run.stdout || '',
      errorLine: Number(run.runtimeError?.match(linePatterns[lang])?.[1]) || null,
      error: run.timeout ? '执行超时（疑似死循环）' : run.runtimeError,
      ...(typeof run.timeMs === 'number' ? { timeMs: run.timeMs } : {}),
    })),
  };
}

async function runCppCore(problem, code, onStatus) {
  const batch = await compileAndRun('cpp', cppCoreSource(problem, code), [''], onStatus);
  if (!batch.runs) return batch;
  const run = batch.runs[0];
  if (run.timeout) return { timeout: true };
  const { results, corrupted } = parseCppJudgeOutput(run.stdout);
  if (corrupted) return { compileError: 'C++ 判题输出格式无效' };
  while (results.length < problem.tests.length) {
    results.push({ ok: false, error: run.runtimeError || '程序未产出判题结果（可能提前退出）', stdout: '' });
  }
  return { results, ...(typeof run.timeMs === 'number' ? { totalTimeMs: run.timeMs } : {}) };
}

async function runNativeCore(lang, problem, code, onStatus) {
  try {
    if (lang === 'cpp') return await runCppCore(problem, code, onStatus);
    const { nativeJob } = await import('./native.js');
    const job = await nativeJob(lang, problem, code);
    const batch = await compileAndRun(lang, job.source, job.inputs, onStatus);
    if (!batch.runs) return batch;
    const run = batch.runs[0];
    return run.timeout ? { timeout: true } : job.parse(run);
  } catch (error) {
    return { compileError: '无法运行核心代码：' + error.message };
  }
}

export { runStdinProgram, runNativeCore };
