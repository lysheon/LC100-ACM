import { bindCodec } from '../../engine/codec.js';
import { jsCoreSource, jsAcmSource } from './source.js';
import { runJsWorker } from './worker.js';
import { runStdinProgram } from '../../engine/compiled.js';
import { runServerScript } from '../../runners/transport.js';

const JS_TIMEOUT = 3000;

// 新 ACM 直接把源码作为 Node 程序执行。旧草稿保留原来的 input 函数参数。
async function runNode(lang, problem, mode, code, onStatus, nodeStdio) {
  if (mode === 'acm' && nodeStdio) return runStdinProgram(lang, problem, code, onStatus);
  const core = mode === 'core';
  if (core) code = bindCodec(problem, lang, code);
  const name = problem.design ? problem.className : problem.functionName;
  const driver = core ? jsCoreSource(problem, '', '__entry()') : jsAcmSource(problem, '', '__entry');
  // 核心代码放在文件顶层，允许 import 声明，编译行号直接对应编辑器。
  const body = core
    ? code
    : `function __entry(${lang === 'typescript' ? 'input: string, console: Console' : 'input, console'}) {\n${code}\n}`;
  const entry = core ? `() => typeof ${name} === 'function' ? ${name} : null` : '__entry';
  const source = [
    body,
    `;new Function('__entry', '__judgeSend', ${JSON.stringify(driver)})(`,
    `  ${entry}, value => globalThis.process.stdout.write(JSON.stringify(value))`,
    ');',
  ].join('\n');
  const result = await runServerScript(lang, source, '', onStatus);
  if (!result) {
    const src = core ? jsCoreSource(problem, code) : jsAcmSource(problem, code);
    return runJsWorker(src, JS_TIMEOUT);
  }
  if (!core) {
    if (result.errorLine) result.errorLine = Math.max(1, result.errorLine - 1);
    for (const r of result.results || []) if (r.errorLine) r.errorLine = Math.max(1, r.errorLine - 1);
  }
  if (result.compileError) {
    const lastLine = code.split('\n').length;
    result.compileError = result.compileError.replace(/main\.ts\((\d+),(\d+)\)/g, (_, row, col) => {
      const line = Math.min(lastLine, Math.max(1, Number(row) - (core ? 0 : 1)));
      result.errorLine ??= line;
      return `第 ${line} 行，第 ${col} 列`;
    });
  }
  return result;
}

export { runNode };
