const JUDGE0_URL = 'https://ce.judge0.com/submissions?base64_encoded=true&wait=true';
const WANDBOX_URL = 'https://wandbox.org/api/compile.json';
const REMOTE_NET_TIMEOUT = 60000;

const REMOTE_LANGS = {
  c: {
    label: 'C',
    judge0Id: 103,
    wandbox: { compiler: 'gcc-13.2.0-c', options: '' },
  },
  rust: {
    label: 'Rust',
    judge0Id: 108,
    wandbox: { compiler: 'rust-1.85.0', options: '' },
  },
  cpp: {
    label: 'C++',
    judge0Id: 105, // GCC 14.1.0
    wandbox: { compiler: 'gcc-13.2.0', options: 'gnu++17' },
  },
  java: {
    label: 'Java',
    judge0Id: 91, // Java (JDK 17.0.6)
    wandbox: { compiler: 'openjdk-jdk-22+36', options: '' },
  },
  go: {
    label: 'Go',
    judge0Id: 95, // Go (1.18.5)
    wandbox: { compiler: 'go-head', options: '' },
  },
  swift: {
    label: 'Swift',
    judge0Id: 83, // Swift (5.2.3)
    wandbox: { compiler: 'swift-5.9.2', options: '' },
  },
};

function b64FromText(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function textFromB64(b64) {
  if (!b64) return '';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function remoteJudge0(lang, source, stdin) {
  const cfg = REMOTE_LANGS[lang];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REMOTE_NET_TIMEOUT);
  try {
    const resp = await fetch(JUDGE0_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source_code: b64FromText(source),
        language_id: cfg.judge0Id,
        stdin: b64FromText(stdin || ''),
        cpu_time_limit: 5,
        wall_time_limit: 15,
      }),
      signal: controller.signal,
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    if (data.message && !data.status) return { compileError: '远程判题服务返回错误：' + data.message };
    const stdout = textFromB64(data.stdout);
    const stderr = textFromB64(data.stderr);
    const compileOutput = textFromB64(data.compile_output);
    const statusId = data.status && data.status.id;
    if (statusId === 6) return { compileError: compileOutput || '编译失败' };
    if (statusId === 5) return { timeout: true, stdout };
    if (statusId === 3 || statusId === 4) return { ok: true, stdout, stderr };
    if (statusId === 1 || statusId === 2) return { compileError: '远程判题服务繁忙，请稍后重试' };
    const desc = (data.status && data.status.description) || '未知错误';
    return {
      runtimeError: '运行时错误（' + desc + '）' + (stderr ? '：' + stderr.slice(-500) : ''),
      stdout,
      stderr,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function remoteWandbox(lang, source, stdin) {
  const cfg = REMOTE_LANGS[lang];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REMOTE_NET_TIMEOUT);
  try {
    const payload = { code: source, compiler: cfg.wandbox.compiler, stdin: stdin || '' };
    if (cfg.wandbox.options) payload.options = cfg.wandbox.options;
    const resp = await fetch(WANDBOX_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    if (data.compiler_error) return { compileError: data.compiler_error };
    const stdout = data.program_message || '';
    if (data.signal)
      return {
        timeout: /time/i.test(data.signal),
        runtimeError: /time/i.test(data.signal) ? null : '运行时错误（' + data.signal + '）',
        stdout,
      };
    if (data.status !== '0') return { runtimeError: '运行时错误（退出码 ' + data.status + '）', stdout };
    return { ok: true, stdout, stderr: '' };
  } finally {
    clearTimeout(timer);
  }
}

async function remoteExec(lang, source, stdin) {
  const label = REMOTE_LANGS[lang]?.label || lang;
  let primaryErr = null;
  try {
    return await remoteJudge0(lang, source, stdin);
  } catch (err) {
    primaryErr = err;
    try {
      return await remoteWandbox(lang, source, stdin);
    } catch (fallbackErr) {
      const msg = `${primaryErr?.message || ''} ${fallbackErr?.message || ''}`;
      if (/429|503|rate/i.test(msg)) {
        return { compileError: `${label} 远程编译服务当前限流或繁忙，请稍后重试` };
      }
      if (primaryErr?.name === 'AbortError' || fallbackErr?.name === 'AbortError') {
        return { compileError: `${label} 远程编译请求超时，请稍后重试` };
      }
      return {
        compileError: `${label} 判题需要联网访问远程编译服务，请检查网络后重试（JavaScript / Python 不受影响）`,
      };
    }
  }
}

export async function runRemoteBatch(lang, source, inputs) {
  const runs = [];
  for (const input of inputs) {
    const run = await remoteExec(lang, source, input);
    if (run.compileError) return run;
    runs.push(run);
  }
  return { runs };
}
