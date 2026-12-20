import { bindCodec } from './codec.js';
import { signature } from './signature.js';
import { encodeCases, decodeCase } from './cases.js';
import { CPP_SENTINEL } from '../languages/cpp/index.js';

// 只在提交该语言时加载适配器。所有测试共用一次编译，输入中不包含预期答案。
const adapters = {
  c: () => import('../languages/c/index.js'),
  java: () => import('../languages/java/index.js'),
  go: () => import('../languages/go/index.js'),
  rust: () => import('../languages/rust/index.js'),
  swift: () => import('../languages/swift/index.js'),
};

export async function nativeJob(lang, problem, code) {
  const sig = signature(problem);
  const { input, graphs } = encodeCases(problem, sig);
  const adapter = await adapters[lang]();
  const source = adapter.source(sig, bindCodec(problem, lang, code));
  function parse(run) {
    const results = [];
    let stdout = [];
    for (const line of String(run.stdout || '').split(/\r?\n/)) {
      if (!line.startsWith(CPP_SENTINEL)) {
        stdout.push(line);
        continue;
      }
      const index = results.length;
      const log = stdout.join('\n');
      stdout = [];
      try {
        const value = JSON.parse(line.slice(CPP_SENTINEL.length));
        const got = decodeCase(sig, problem.tests[index], graphs[index], value);
        results.push({ ok: true, got, stdout: log });
      } catch (error) {
        results.push({
          ok: false,
          error: error instanceof SyntaxError ? '判题结果无法解析' : error.message,
          stdout: log,
        });
      }
    }
    if (results.length > problem.tests.length) return { compileError: '判题结果数量无效' };
    const error = run.runtimeError || results.find(r => !r.ok)?.error || '程序提前退出，未返回结果';
    if (!run.ok && results.length === problem.tests.length)
      results[results.length - 1] = { ok: false, error };
    while (results.length < problem.tests.length) {
      results.push({ ok: false, error, stdout: stdout.join('\n') });
      stdout = [];
    }
    return { results, totalTimeMs: run.timeMs };
  }
  return { source, inputs: [input], parse };
}
