import { isNodeLanguage } from '../../shared/languages.js';
import { cppDiagnostics } from '../languages/cpp/diagnostics.js';

// ---------- 编译判题 ----------
const remoteRequested = () => new URLSearchParams(globalThis.location?.search).get('judge') === 'remote';
const onLocalhost = ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname);
export const compilerLocation = remoteRequested() ? '远程' : onLocalhost ? '本地' : '站内';
const linePatterns = {
  typescript: /main\.ts[(:](\d+)/,
  javascript: /main\.m?js:(\d+)/,
  c: /(?:solution|main\.c):(\d+)/,
  cpp: /(?:solution|main\.cpp):(\d+)/,
  java: /Main\.java:(\d+)/,
  go: /\.go:(\d+)/,
  swift: /main\.swift:(\d+)/,
  rust: /(?:main|solution|prog)\.rs:(\d+)/,
};
let sandboxConfirmed = false;

async function postServerJudge(lang, source, inputs, nodeStdio) {
  const startHint = onLocalhost
    ? '请在项目目录运行 npm start，然后打开终端显示的本机地址。'
    : '本站的隔离判题服务暂时不可用。';
  try {
    if (!onLocalhost && !sandboxConfirmed) {
      if (globalThis.location?.protocol !== 'https:')
        return { environmentError: '请使用 HTTPS 地址打开刷题网站。', offlineStatic: true };
      const capabilities = await fetch('/api/judge', {
        redirect: 'error',
        signal: AbortSignal.timeout(5000),
      });
      if (!capabilities.ok || (await capabilities.json()).mode !== 'sandbox')
        return { environmentError: startHint, offlineStatic: true };
      sandboxConfirmed = true;
    }
    const response = await fetch('/api/judge', {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang, source, inputs, nodeStdio }),
      signal: AbortSignal.timeout(130000),
    });
    if (!response.headers.get('content-type')?.includes('application/json'))
      return { environmentError: startHint, offlineStatic: true };
    const batch = await response.json();
    if (!response.ok) return { environmentError: batch.error || startHint };
    return batch;
  } catch (error) {
    return {
      environmentError: error.name === 'TimeoutError' ? '判题请求超时' : startHint,
      offlineStatic: error.name !== 'TimeoutError',
    };
  }
}

async function compileAndRun(lang, source, inputs, onStatus) {
  onStatus?.('compiling');
  let batch;
  const nodeStdio = isNodeLanguage(lang);
  if (remoteRequested() && !nodeStdio) {
    const { runRemoteBatch } = await import('../runners/remote.js');
    batch = await runRemoteBatch(lang, source, inputs);
  } else {
    batch = await postServerJudge(lang, source, inputs, nodeStdio || undefined);
  }
  if (batch?.compileError) {
    const diagnostic = String(batch.compileError).trim();
    const lines = diagnostic.split('\n');
    const line = diagnostic.match(linePatterns[lang])?.[1];
    const diagnostics = lang === 'cpp' ? cppDiagnostics(lines) : lines;
    return {
      compileError: (diagnostics.length ? diagnostics : lines).slice(0, 10).join('\n'),
      errorLine: Number(line) || null,
    };
  }
  if (batch?.environmentError) return batch;
  if (!Array.isArray(batch?.runs) || batch.runs.length !== inputs.length)
    return { environmentError: '判题服务返回的用例数量无效' };
  return batch;
}

async function runServerScript(lang, source, stdin, onStatus) {
  if (remoteRequested() && lang === 'python') return null;
  onStatus?.('compiling');
  const batch = await postServerJudge(lang, source, [stdin]);
  if (batch?.environmentError) {
    if (onLocalhost && batch.offlineStatic && lang !== 'typescript') return null;
    return batch;
  }
  if (batch?.compileError) return batch;
  const run = batch?.runs?.[0];
  if (!run) return { environmentError: '服务器判题返回无效' };
  if (run.timeout) return { timeout: true };
  if (!run.ok)
    return {
      compileError: run.runtimeError || '服务器运行异常',
      errorLine: linePatterns[lang] ? Number(run.runtimeError?.match(linePatterns[lang])?.[1]) || null : null,
    };
  try {
    return JSON.parse(run.stdout);
  } catch {
    return { compileError: '判题输出解析失败', rawError: run.stdout };
  }
}

export { linePatterns, compileAndRun, runServerScript };
