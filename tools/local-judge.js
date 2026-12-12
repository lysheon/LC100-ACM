import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JUDGE_LIMITS } from '../js/judge-contract.js';

export function useProjectToolchains() {
  if (process.platform !== 'win32') return;
  const root = fileURLToPath(new URL('../.toolchains/', import.meta.url));
  process.env.PATH = [process.env.PATH, join(root, 'w64devkit', 'bin'), join(root, 'go', 'bin')].join(delimiter);
}

const binary = process.platform === 'win32' ? 'solution.exe' : 'solution';
const languages = {
  cpp: { file: 'main.cpp', build: ['g++', '-std=c++17', '-O2', 'main.cpp', '-o', binary] },
  java: {
    file: 'Main.java', build: ['javac', '--release', '17', '-encoding', 'UTF-8', '-proc:none', 'Main.java'],
    run: ['java', '-Dfile.encoding=UTF-8', '-cp', '.', 'Main'],
  },
  go: { file: 'main.go', build: ['go', 'build', '-o', binary, 'main.go'] },
  swift: { file: 'main.swift', build: ['swiftc', '-O', 'main.swift', '-o', binary] },
  javascript: { file: 'main.js', run: ['node', 'main.js'] },
  python: { file: 'main.py', run: ['python3', 'main.py'] },
};

// C++ 核心模式的源码已经包含判题器生成的测试数据。
export const maxBodyBytes = 8 * 1024 * 1024;
const maxSourceBytes = 4 * 1024 * 1024;

export function validSubmission(job) {
  return job && typeof job.lang === 'string' && Object.hasOwn(languages, job.lang) && typeof job.source === 'string' &&
    Buffer.byteLength(job.source) <= maxSourceBytes &&
    Array.isArray(job.inputs) && job.inputs.length > 0 && job.inputs.length <= 64 &&
    job.inputs.every(input => typeof input === 'string' && Buffer.byteLength(input) <= JUDGE_LIMITS.inputBytes);
}

function execute([command, ...args], options, input = '') {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const child = execFile(command, args, {
      windowsHide: true, encoding: 'utf8', killSignal: 'SIGKILL', maxBuffer: JUDGE_LIMITS.stdoutBytes, ...options,
    }, (error, stdout, stderr) => {
      const timeMs = Date.now() - started;
      if (options.signal.aborted) return reject(options.signal.reason);
      if (!error) return resolve({ ok: true, stdout, timeMs });
      if (error.code === 'ENOENT') return resolve({ environmentError: '找不到 ' + command + '，请检查本机工具链。' });
      if (error.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') return resolve({ runtimeError: '程序输出超出限制', timeMs });
      if (error.killed) return resolve({ timeout: true, stdout, timeMs });
      resolve({ runtimeError: stderr.trim().slice(0, 8192) || '进程异常退出（' + (error.signal || error.code) + '）', stdout, timeMs });
    });
    // 程序可以正常退出而不读完 stdin，退出状态由 execFile 返回。
    child.stdin?.on('error', () => {});
    child.stdin?.end(input);
  });
}

export async function judgeLocally({ lang, source, inputs }, signal) {
  const spec = languages[lang];
  const cwd = await mkdtemp(join(tmpdir(), 'lc100-judge-'));
  try {
    await writeFile(join(cwd, spec.file), source);
    const options = { cwd, signal, timeout: 90000 };
    if (lang === 'go') {
      options.env = { ...process.env, GO111MODULE: 'off', GOWORK: 'off', GOTOOLCHAIN: 'local', GOPROXY: 'off', CGO_ENABLED: '0', GOTELEMETRY: 'off' };
    }
    if (spec.build) {
      const build = await execute(spec.build, options);
      if (build.environmentError) return build;
      if (!build.ok) return { compileError: build.timeout ? '编译超时' : build.runtimeError };
    }

    const command = spec.run || [join(cwd, binary)];
    const inSandbox = Boolean(process.env.LC100_GO_CACHE_SEED || process.env.GOMAXPROCS === '1');
    const caseConcurrency = inSandbox ? 1 : Math.max(1, Math.min(4, Number(process.env.LC100_CASE_CONCURRENCY) || 2));
    const runs = new Array(inputs.length);
    let nextIndex = 0;
    let consecutiveTimeouts = 0;
    let envError = null;

    async function worker() {
      while (!envError) {
        const i = nextIndex++;
        if (i >= inputs.length) break;
        signal.throwIfAborted();
        if (consecutiveTimeouts >= 2) {
          runs[i] = { timeout: true, stdout: '', timeMs: 0 };
          continue;
        }
        const result = await execute(command, { cwd, signal, timeout: 5000 }, inputs[i]);
        if (result.environmentError) {
          envError = result;
          return;
        }
        consecutiveTimeouts = result.timeout ? consecutiveTimeouts + 1 : 0;
        runs[i] = result;
      }
    }

    await Promise.all(Array.from({ length: Math.min(caseConcurrency, inputs.length) }, worker));
    if (envError) return envError;
    return { runs };
  } finally {
    await rm(cwd, { recursive: true, force: true, maxRetries: 4, retryDelay: 100 });
  }
}
