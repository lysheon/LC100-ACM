import { bindCodec } from '../../engine/codec.js';
import { runPythonJob } from './worker.js';
// ---------- Python 断点单步调试 ----------

export async function debugPython({ code, problem, mode, customInput = '', onStatus }) {
  if (mode === 'core' && problem.design) {
    return { compileError: '设计类题目暂不支持核心模式单步调试，可切换到 ACM 模式调试' };
  }
  let tests;
  if (mode === 'core') {
    if (customInput.trim()) {
      try {
        const args = JSON.parse(customInput);
        if (!Array.isArray(args)) throw new Error('参数必须是最外层为数组的 JSON');
        tests = [{ args }];
      } catch (e) {
        return { compileError: '自定义参数解析失败：' + e.message };
      }
    } else {
      const sample = problem.tests && problem.tests[0];
      if (!sample) return { compileError: '该题目缺少示例用例' };
      tests = [{ args: sample.args }];
    }
  } else {
    const sample = problem.acmTests && problem.acmTests[0];
    const stdin = customInput.trim() ? customInput : sample ? sample.input : '';
    tests = [{ input: stdin }];
  }
  const raw = await runPythonJob(
    {
      mode: 'debug',
      debugMode: mode,
      code: mode === 'core' ? bindCodec(problem, 'python', code) : code,
      testsJson: JSON.stringify(tests),
      fname: problem.functionName || '',
      argSpecJson: JSON.stringify(problem.argSpec || null),
      contractJson: 'null',
      resultKind: 'plain',
      design: false,
      cname: null,
    },
    onStatus,
  );
  if (raw.timeout) return { compileError: '调试执行超时（疑似死循环），Python 环境已自动重置' };
  return raw;
}
