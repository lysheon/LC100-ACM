import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JUDGE_LIMITS } from '../../shared/judge-contract.js';
import { Script } from 'node:vm';
import { TS_NODE, isNodeLanguage } from '../../shared/languages.js';

const toolchains = fileURLToPath(new URL('../../.toolchains/', import.meta.url));

export function useProjectToolchains() {
  if (process.platform !== 'win32') return;
  process.env.PATH = [
    process.env.PATH,
    join(toolchains, 'w64devkit', 'bin'),
    join(toolchains, 'go', 'bin'),
    join(toolchains, 'rust', 'bin'),
  ].join(delimiter);
}

const binary = process.platform === 'win32' ? 'solution.exe' : 'solution';
const tsc = fileURLToPath(new URL('../../node_modules/typescript/bin/tsc', import.meta.url));
const languages = {
  c: {
    file: 'main.c',
    build: ['gcc', '-std=c17', '-Werror=implicit-function-declaration', '-O2', 'main.c', '-o', binary, '-lm'],
  },
  cpp: { file: 'main.cpp', build: ['g++', '-std=c++17', '-O2', 'main.cpp', '-o', binary] },
  java: {
    // -encoding 只设置源码编码。Windows 上 JDK 17 的诊断也要和子进程读取方式一致。
    file: 'Main.java',
    build: [
      'javac',
      ...(process.platform === 'win32' ? ['-J-Dfile.encoding=UTF-8'] : []),
      '--release',
      '17',
      '-encoding',
      'UTF-8',
      '-proc:none',
      'Main.java',
    ],
    run: ['java', '-Dfile.encoding=UTF-8', '-cp', '.', 'Main'],
  },
  go: { file: 'main.go', build: ['go', 'build', '-o', binary, 'main.go'] },
  // Hot 100 用例以小输入为主。避免 -O 在递归代码上内联膨胀并耗尽编译沙箱内存。
  swift: { file: 'main.swift', build: ['swiftc', '-Onone', 'main.swift', '-o', binary] },
  rust: { file: 'main.rs', build: ['rustc', '--edition=2021', '-O', 'main.rs', '-o', binary] },
  typescript: {
    file: 'main.ts',
    build: [
      process.execPath,
      tsc,
      '--target',
      'ES2022',
      '--lib',
      'ES2022',
      '--module',
      'commonjs',
      '--noEmitOnError',
      '--sourceMap',
      '--skipLibCheck',
      '--noResolve',
      '--esModuleInterop',
      '--moduleDetection',
      'force',
      '--pretty',
      'false',
      'globals.d.ts',
      'main.ts',
    ],
    run: [process.execPath, '--enable-source-maps', 'main.js'],
  },
  javascript: { file: 'main.js', run: [process.execPath, 'main.js'] },
  python: { file: 'main.py', run: [process.platform === 'win32' ? 'python' : 'python3', 'main.py'] },
};

// C++ 核心模式的源码已经包含判题器生成的测试数据。
export const maxBodyBytes = 8 * 1024 * 1024;
const maxSourceBytes = 4 * 1024 * 1024;

export function validSubmission(job) {
  return (
    job &&
    typeof job.lang === 'string' &&
    Object.hasOwn(languages, job.lang) &&
    typeof job.source === 'string' &&
    Buffer.byteLength(job.source) <= maxSourceBytes &&
    (job.nodeStdio === undefined || (isNodeLanguage(job.lang) && typeof job.nodeStdio === 'boolean')) &&
    Array.isArray(job.inputs) &&
    job.inputs.length > 0 &&
    job.inputs.length <= 64 &&
    job.inputs.every(
      input => typeof input === 'string' && Buffer.byteLength(input) <= JUDGE_LIMITS.inputBytes,
    )
  );
}

function execute([command, ...args], options, input = '') {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const child = execFile(
      command,
      args,
      {
        windowsHide: true,
        encoding: 'utf8',
        killSignal: 'SIGKILL',
        maxBuffer: JUDGE_LIMITS.stdoutBytes,
        ...options,
      },
      (error, stdout, stderr) => {
        const timeMs = Date.now() - started;
        if (options.signal.aborted) return reject(options.signal.reason);
        if (!error) return resolve({ ok: true, stdout, timeMs });
        if (error.code === 'ENOENT')
          return resolve({ environmentError: '找不到 ' + command + '，请检查本机工具链。' });
        if (error.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER')
          return resolve({ runtimeError: '程序输出超出限制', timeMs });
        if (error.killed) return resolve({ timeout: true, stdout, timeMs });
        resolve({
          runtimeError:
            stderr.trim().slice(0, 8192) || '进程异常退出（' + (error.signal || error.code) + '）',
          stdout,
          timeMs,
        });
      },
    );
    // 程序可以正常退出而不读完 stdin，退出状态由 execFile 返回。
    child.stdin?.on('error', () => {});
    child.stdin?.end(input);
  });
}

// 兼容尚未默认开启模块语法检测的 Node 版本。这里只解析语法，执行始终在子进程中。
function javascriptSpec(source) {
  if (/\b(import|export|await)\b/.test(source)) {
    try {
      new Script(source);
    } catch (error) {
      if (error instanceof SyntaxError) return { file: 'main.mjs', run: [process.execPath, 'main.mjs'] };
      throw error;
    }
  }
  return languages.javascript;
}

export async function judgeLocally({ lang, source, inputs }, signal) {
  const spec = lang === 'javascript' ? javascriptSpec(source) : languages[lang];
  const cwd = await mkdtemp(join(tmpdir(), 'lc100-judge-'));
  try {
    await writeFile(join(cwd, spec.file), source);
    if (lang === 'typescript') await writeFile(join(cwd, 'globals.d.ts'), TS_NODE);
    const options = { cwd, signal, timeout: 90000 };
    if (lang === 'rust' && process.platform === 'win32') {
      // 便携 GCC 缺少 Rust GNU 需要的 libgcc_eh，保留 rustc 自带链接器的自动探测。
      const gcc = join(toolchains, 'w64devkit', 'bin');
      const path = process.env.PATH.split(delimiter)
        .filter(dir => dir !== gcc)
        .join(delimiter);
      options.env = { ...process.env, PATH: path };
    }
    if (lang === 'go') {
      options.env = {
        ...process.env,
        GO111MODULE: 'off',
        GOWORK: 'off',
        GOTOOLCHAIN: 'local',
        GOPROXY: 'off',
        CGO_ENABLED: '0',
        GOTELEMETRY: 'off',
      };
    }
    if (spec.build) {
      const build = await execute(spec.build, options);
      if (build.environmentError) return build;
      if (!build.ok) {
        // tsc 将编译诊断写到 stdout，其他编译器通常用 stderr。
        const diagnostic =
          lang === 'typescript' && build.stdout ? build.stdout.trim().slice(0, 8192) : build.runtimeError;
        return { compileError: build.timeout ? '编译超时' : diagnostic };
      }
    }

    const command = spec.run || [join(cwd, binary)];
    const inSandbox = Boolean(process.env.LC100_GO_CACHE_SEED || process.env.GOMAXPROCS === '1');
    const caseConcurrency = inSandbox
      ? 1
      : Math.max(1, Math.min(4, Number(process.env.LC100_CASE_CONCURRENCY) || 2));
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
