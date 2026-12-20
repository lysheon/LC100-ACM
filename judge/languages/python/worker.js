import { JUDGE_LIMITS, quotaError } from '../../../shared/judge-contract.js';
import { PY_CORE_HARNESS, PY_DESIGN_HARNESS, PY_ACM_HARNESS, PY_CHECK_HARNESS } from './source.js';
import { PY_DEBUG_HARNESS } from './trace.js';

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.28.2/full/';
// 本地自托管的 Pyodide 运行时（vendor/pyodide/），离线可用；文件缺失或损坏时回退 CDN。
const PYODIDE_LOCAL = new URL(/* @vite-ignore */ '/vendor/pyodide/', import.meta.url).href;

const PY_RUN_TIMEOUT = 8000;
const PY_LOAD_TIMEOUT = 40000;
const PY_ENV_RETRIES = 1;

// ---------- Python 运行（Pyodide Worker，常驻复用） ----------

function pyWorkerSource() {
  return (
    `let __pyBase = ${JSON.stringify(PYODIDE_LOCAL)};\n` +
    `try { importScripts(__pyBase + 'pyodide.js'); } catch (e) {\n` +
    `  __pyBase = ${JSON.stringify(PYODIDE_CDN)};\n` +
    `  importScripts(__pyBase + 'pyodide.js');\n` +
    `}\n` +
    `const PY_CORE_HARNESS = ${JSON.stringify(PY_CORE_HARNESS)};\n` +
    `const PY_DESIGN_HARNESS = ${JSON.stringify(PY_DESIGN_HARNESS)};\n` +
    `const PY_ACM_HARNESS = ${JSON.stringify(PY_ACM_HARNESS)};\n` +
    `const PY_DEBUG_HARNESS = ${JSON.stringify(PY_DEBUG_HARNESS)};\n` +
    `const PY_CHECK_HARNESS = ${JSON.stringify(PY_CHECK_HARNESS)};\n` +
    `let __pyPromise = null;\n` +
    `function __getPy(jobId) {\n` +
    `  if (!__pyPromise) {\n` +
    `    postMessage({ type: 'status', stage: 'loading', jobId });\n` +
    `    __pyPromise = loadPyodide({ indexURL: __pyBase }).catch((err) => {\n` +
    `      if (__pyBase === ${JSON.stringify(PYODIDE_CDN)}) throw err;\n` +
    `      __pyBase = ${JSON.stringify(PYODIDE_CDN)};\n` +
    `      return loadPyodide({ indexURL: __pyBase });\n` +
    `    });\n` +
    `  }\n` +
    `  return __pyPromise;\n` +
    `}\n` +
    `onmessage = async (e) => {\n` +
    `  const { jobId, mode, debugMode, code, testsJson, fname, argSpecJson, contractJson, resultKind, design, cname } = e.data;\n` +
    `  let stage = 'loading';\n` +
    `  try {\n` +
    `    const pyodide = await __getPy(jobId);\n` +
    `    stage = 'running';\n` +
    `    postMessage({ type: 'status', stage, jobId });\n` +
    `    pyodide.globals.set('__user_code', code);\n` +
    `    pyodide.globals.set('__tests_json', testsJson);\n` +
    `    let harness;\n` +
    `    if (mode === 'check') {\n` +
    `      harness = PY_CHECK_HARNESS;\n` +
    `    } else if (mode === 'debug') {\n` +
    `      pyodide.globals.set('__debug_mode', debugMode || 'core');\n` +
    `      pyodide.globals.set('__arg_spec_json', argSpecJson);\n` +
    `      pyodide.globals.set('__fname', fname || '');\n` +
    `      harness = PY_DEBUG_HARNESS;\n` +
    `    } else if (mode === 'core') {\n` +
    `      if (design) {\n` +
    `        pyodide.globals.set('__cname', cname);\n` +
    `        harness = PY_DESIGN_HARNESS;\n` +
    `      } else {\n` +
    `        pyodide.globals.set('__arg_spec_json', argSpecJson);\n` +
    `        pyodide.globals.set('__contract_json', contractJson);\n` +
    `        pyodide.globals.set('__fname', fname);\n` +
    `        pyodide.globals.set('__result_kind', resultKind);\n` +
    `        harness = PY_CORE_HARNESS;\n` +
    `      }\n` +
    `    } else {\n` +
    `      harness = PY_ACM_HARNESS;\n` +
    `    }\n` +
    `    const out = pyodide.runPython(harness);\n` +
    `    const payload = JSON.parse(out);\n` +
    `    if (payload.results) for (const result of payload.results) {\n` +
    `      if (typeof result.stdout === 'string' && new TextEncoder().encode(result.stdout).byteLength > ${JUDGE_LIMITS.stdoutBytes}) { result.ok = false; result.stdout = ''; result.error = ${JSON.stringify(quotaError('stdout', JUDGE_LIMITS.stdoutBytes))}; }\n` +
    `      if ('got' in result && new TextEncoder().encode(JSON.stringify(result.got)).byteLength > ${JUDGE_LIMITS.resultBytes}) { result.ok = false; delete result.got; result.error = ${JSON.stringify(quotaError('result', JUDGE_LIMITS.resultBytes))}; }\n` +
    `    }\n` +
    `    postMessage({ type: 'result', jobId, payload });\n` +
    `  } catch (err) {\n` +
    `    if (stage === 'loading') postMessage({ type: 'environmentError', jobId, error: String(err) });\n` +
    `    else postMessage({ type: 'result', jobId, payload: { compileError: String(err) } });\n` +
    `  }\n` +
    `};\n`
  );
}

let pyWorker = null;
let pyWorkerGeneration = 0;
let pyJobSeq = 0;
let pyReady = false;
let pyActive = null;
const pyQueue = [];

export function isPythonReady() {
  return pyReady;
}

let pyPrewarmStarted = false;
export function prewarmPython() {
  if (pyReady || pyWorker || pyPrewarmStarted) return;
  pyPrewarmStarted = true;
  runPythonJob(
    {
      mode: 'check',
      code: 'pass',
      testsJson: '[]',
      fname: null,
      argSpecJson: 'null',
      contractJson: 'null',
      resultKind: 'plain',
      design: false,
      cname: null,
    },
    null,
  ).catch(() => {});
}

export async function checkPythonSyntax(code) {
  if (!pyWorker) return { skipped: true };
  const raw = await runPythonJob(
    {
      mode: 'check',
      code,
      testsJson: '[]',
      fname: null,
      argSpecJson: 'null',
      contractJson: 'null',
      resultKind: 'plain',
      design: false,
      cname: null,
    },
    null,
  );
  if (raw.timeout || raw.compileError) return { skipped: true };
  return raw;
}

function ensurePyWorker() {
  if (pyWorker) return pyWorker;
  const generation = ++pyWorkerGeneration;
  const url = URL.createObjectURL(new Blob([pyWorkerSource()], { type: 'text/javascript' }));
  const worker = new Worker(url);
  URL.revokeObjectURL(url);
  pyWorker = worker;
  worker.onmessage = e => {
    if (worker !== pyWorker || generation !== pyWorkerGeneration || !pyActive) return;
    const msg = e.data;
    if (msg.jobId !== pyActive.jobId) return;
    if (msg.type === 'status') {
      pyActive.phase = msg.stage;
      if (msg.stage === 'running') {
        pyReady = true;
        armPyTimer(pyActive, PY_RUN_TIMEOUT, () => failActive({ timeout: true }, false));
      }
      pyActive.onStatus?.(msg.stage);
    } else if (msg.type === 'result') {
      settleActive(msg.payload);
    } else if (msg.type === 'environmentError') {
      failActive({ compileError: 'Python 运行环境出错：' + msg.error }, true);
    }
  };
  worker.onerror = e => {
    if (worker !== pyWorker || generation !== pyWorkerGeneration) return;
    e.preventDefault();
    const message = 'Python 运行环境出错：' + (e.message || '未知错误');
    failActive({ compileError: message }, pyActive?.phase !== 'running');
  };
  return worker;
}

function killPyWorker() {
  const worker = pyWorker;
  pyWorker = null;
  pyReady = false;
  pyWorkerGeneration += 1;
  worker?.terminate();
}

function armPyTimer(entry, timeout, callback) {
  clearTimeout(entry.timer);
  entry.timer = setTimeout(callback, timeout);
}

function settleActive(payload) {
  const entry = pyActive;
  if (!entry || entry.settled) return;
  entry.settled = true;
  clearTimeout(entry.timer);
  pyActive = null;
  entry.resolve(payload);
  pumpPythonQueue();
}

function failActive(payload, retryEnvironment) {
  const entry = pyActive;
  if (!entry || entry.settled) return;
  clearTimeout(entry.timer);
  killPyWorker();
  pyActive = null;
  if (retryEnvironment && entry.retries < PY_ENV_RETRIES) {
    entry.retries += 1;
    entry.phase = 'queued';
    entry.onStatus?.('loading');
    pyQueue.unshift(entry);
    pumpPythonQueue();
    return;
  }
  entry.settled = true;
  entry.resolve(payload);
  pumpPythonQueue();
}

function pumpPythonQueue() {
  if (pyActive || pyQueue.length === 0) return;
  const entry = pyQueue.shift();
  pyActive = entry;
  entry.phase = 'loading';
  const worker = ensurePyWorker();
  armPyTimer(entry, PY_LOAD_TIMEOUT, () => failActive({ timeout: true, loading: true }, true));
  worker.postMessage({ jobId: entry.jobId, ...entry.payload });
}

function runPythonJob(payload, onStatus) {
  return new Promise(resolve => {
    pyQueue.push({
      jobId: ++pyJobSeq,
      payload,
      onStatus,
      resolve,
      timer: null,
      retries: 0,
      phase: 'queued',
      settled: false,
    });
    pumpPythonQueue();
  });
}

export { runPythonJob };
