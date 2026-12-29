import { TS_NODE } from '../../../shared/languages.js';
import { registerCompletions } from './completions.js';

const MONACO_CDN = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs';
// 本地自托管的 Monaco（vendor/monaco/vs），离线可用；缺失或加载失败时回退 CDN。
const MONACO_LOCAL = new URL(/* @vite-ignore */ '/vendor/monaco/vs', import.meta.url).href;

let monacoPromise = null;
const configuredMonaco = new WeakSet();

function configureMonaco(monaco) {
  if (configuredMonaco.has(monaco)) return;

  // JS 只保留语法错误（红色波浪线）：
  // - 关语义检查（会把 input 等全局变量误报为未定义）
  // - 过滤建议级提示（未使用变量、隐式 any——对刷题代码全是噪音）
  const jsDefaults = monaco.languages.typescript.javascriptDefaults;
  jsDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
    diagnosticCodesToIgnore: [
      6133, 6192, 6196, 6198, 6199, 7005, 7006, 7017, 7019, 7026, 7027, 7034, 7044, 8006, 8016, 8020,
    ],
  });
  jsDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.ESNext,
    allowNonTsExtensions: true,
  });
  const tsDefaults = monaco.languages.typescript.typescriptDefaults;
  tsDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts'],
    esModuleInterop: true,
    module: monaco.languages.typescript.ModuleKind.CommonJS,
    allowNonTsExtensions: true,
    skipLibCheck: true,
  });
  tsDefaults.addExtraLib(TS_NODE, 'file:///lc100-node.d.ts');
  // 启用 JS/TS 原生智能补全、参数提示与悬浮文档；保留现有语法诊断。
  for (const defaults of [jsDefaults, tsDefaults]) {
    defaults.setModeConfiguration({
      ...defaults.modeConfiguration,
      completionItems: true,
      signatureHelp: true,
      hovers: true,
      codeActions: false,
    });
  }
  registerCompletions(monaco);
  configuredMonaco.add(monaco);
}

// 从指定 base（本地 vendor 或 CDN）加载 loader.js 与 editor.main。
function loadMonacoFrom(vsBase) {
  return new Promise((resolve, reject) => {
    const loadEditor = () => {
      if (!window.require || typeof window.require.config !== 'function') {
        reject(new Error('Monaco AMD 加载器不可用'));
        return;
      }

      // 所有 worker（含 TS 语言服务）都经 workerMain 引导：它按 workerId 自行加载 tsWorker 等模块
      // 注意 baseUrl 必须是 min/ 这一级（loader 会以它为根拼接 vs/... 模块路径）
      const baseUrl = vsBase.replace(/\/vs$/, '') + '/';
      window.MonacoEnvironment = {
        getWorker: () => {
          const workerUrl = URL.createObjectURL(
            new Blob(
              [
                `self.MonacoEnvironment = { baseUrl: '${baseUrl}' };\n` +
                  `importScripts('${vsBase}/base/worker/workerMain.js');`,
              ],
              { type: 'text/javascript' },
            ),
          );
          const worker = new Worker(workerUrl);
          URL.revokeObjectURL(workerUrl);
          return worker;
        },
      };
      window.require.config({ paths: { vs: vsBase } });
      window.require(
        ['vs/editor/editor.main'],
        () => {
          try {
            configureMonaco(window.monaco);
            resolve(window.monaco);
          } catch (error) {
            reject(error);
          }
        },
        reject,
      );
    };

    if (window.require && typeof window.require.config === 'function') {
      loadEditor();
      return;
    }

    const script = document.createElement('script');
    script.src = `${vsBase}/loader.js`;
    script.onload = () => {
      script.remove();
      loadEditor();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('Monaco 加载失败'));
    };
    document.head.appendChild(script);
  });
}

const MONACO_LOCAL_MISSING_KEY = 'lc100_monaco_no_local';

function loadMonaco() {
  if (window.monaco) {
    configureMonaco(window.monaco);
    return Promise.resolve(window.monaco);
  }
  if (monacoPromise) return monacoPromise;

  let skipLocal = false;
  try {
    skipLocal = sessionStorage.getItem(MONACO_LOCAL_MISSING_KEY) === '1';
  } catch {
    /* ignore */
  }

  // 本地 vendor 优先；文件缺失或加载失败时回退 CDN（需联网），并在会话内缓存缺失状态避免重复 404。
  const attempt = skipLocal
    ? loadMonacoFrom(MONACO_CDN)
    : loadMonacoFrom(MONACO_LOCAL).catch(localError => {
        if (window.monaco) return window.monaco;
        try {
          sessionStorage.setItem(MONACO_LOCAL_MISSING_KEY, '1');
        } catch {
          /* ignore */
        }
        return loadMonacoFrom(MONACO_CDN).catch(cdnError => {
          throw cdnError || localError;
        });
      });

  monacoPromise = attempt;
  attempt.catch(() => {
    // 失败不能永久缓存，否则断网恢复后仍无法重试。
    if (monacoPromise === attempt) monacoPromise = null;
  });
  return attempt;
}

// 返回统一接口 { getValue, setValue, setLanguage, setError, clearError, layout, retry, upgrade, dispose }
// setError(line, message)：在某行标红（line 为空则仅清除）；无行号时也可只显示提示
// lazy: true 时不自动加载 Monaco，由调用方在首次聚焦或进入视口时再调 upgrade() 升级

export { loadMonaco };
