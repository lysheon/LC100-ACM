import { getThemePref } from '../../../shared/records/index.js';
import { handleIndentKeydown } from './indent.js';
import { loadMonaco } from './loader.js';

// Monaco 编辑器封装：CDN 加载，失败时降级为 textarea（保证离线/断网也能用）
// - JavaScript 接 TS 语言服务：输入时实时标语法错误（只开语法检查，避免全局变量误报）
// - 后台诊断只标红，主动判题时定位到错误行
// - retry/upgrade：加载失败后可重试，并将降级编辑区中的内容无损升级到 Monaco

export async function createEditor(
  container,
  { language, value, onChange, lazy = false, legacyInput = false },
) {
  let currentLanguage = language;
  let currentValue = String(value ?? '');
  let currentError = null;
  let currentDebugLine = null;
  const breakpoints = new Set();
  let disposed = false;
  let upgradePromise = null;
  let backend = null;
  let inputLib = null;

  function syncInputType() {
    inputLib?.dispose();
    inputLib = null;
    if (legacyInput && currentLanguage === 'typescript' && backend) {
      inputLib = backend.monaco.languages.typescript.typescriptDefaults.addExtraLib(
        'declare const input: string;',
        'file:///lc100-legacy.d.ts',
      );
    }
  }

  const textarea = document.createElement('textarea');
  textarea.className = 'editor-fallback';
  textarea.value = currentValue;
  textarea.spellcheck = false;

  const retryButton = document.createElement('button');
  retryButton.type = 'button';
  retryButton.className = 'btn editor-retry';
  retryButton.textContent = '重试加载编辑器';
  retryButton.hidden = true;
  retryButton.style.position = 'absolute';
  retryButton.style.top = '10px';
  retryButton.style.right = '10px';
  retryButton.style.zIndex = '2';

  const previousPosition = container.style.position;
  const adjustedPosition = getComputedStyle(container).position === 'static';
  if (adjustedPosition) container.style.position = 'relative';

  const emitChange = () => {
    currentValue = textarea.value;
    if (typeof onChange === 'function') onChange(currentValue);
  };
  textarea.addEventListener('input', emitChange);
  textarea.addEventListener('keydown', handleIndentKeydown);
  container.append(textarea, retryButton);

  function restoreContainerPosition() {
    if (adjustedPosition) container.style.position = previousPosition;
  }

  function showRetry(error) {
    if (disposed || backend) return;
    retryButton.disabled = false;
    retryButton.hidden = false;
    retryButton.textContent = '重试加载编辑器';
    retryButton.title = error instanceof Error ? error.message : String(error || 'Monaco 加载失败');
  }

  function applyFallbackError() {
    const line = currentError && currentError.line;
    textarea.style.outline = line ? '2px solid var(--fail)' : '';
    textarea.title = line ? `第 ${line} 行：${currentError.message || ''}` : '';
  }

  function applyMonacoError() {
    if (!backend) return;
    const { monaco, editor, model } = backend;
    const line = currentError && currentError.line;
    if (!line || line < 1 || line > model.getLineCount()) {
      monaco.editor.setModelMarkers(model, 'judge', []);
      return;
    }
    monaco.editor.setModelMarkers(model, 'judge', [
      {
        severity: monaco.MarkerSeverity.Error,
        message: currentError.message || '此行出错',
        startLineNumber: line,
        startColumn: 1,
        endLineNumber: line,
        endColumn: model.getLineMaxColumn(line),
      },
    ]);
    if (currentError.reveal) editor.revealLineInCenter(line);
  }

  async function upgrade() {
    if (disposed) return false;
    if (backend) return true;
    if (upgradePromise) return upgradePromise;

    retryButton.disabled = true;
    retryButton.hidden = false;
    retryButton.textContent = '正在加载编辑器…';

    const operation = (async () => {
      let monaco;
      try {
        monaco = await loadMonaco();
      } catch (error) {
        showRetry(error);
        return false;
      }

      // dispose 可能发生在网络请求期间；此时绝不能再创建 model 或编辑器实例。
      if (disposed) return false;

      const mount = document.createElement('div');
      mount.style.width = '100%';
      mount.style.height = '100%';
      let model = null;
      let editor = null;
      let contentDisposable = null;

      try {
        // 读取升级瞬间的 textarea 值，包含加载期间用户的全部输入。
        currentValue = textarea.value;
        container.appendChild(mount);
        model = monaco.editor.createModel(currentValue, currentLanguage);
        editor = monaco.editor.create(mount, {
          model,
          theme: getThemePref() === 'dark' ? 'vs-dark' : 'vs',
          minimap: { enabled: false },
          glyphMargin: true,
          fontSize: 13.5,
          lineHeight: 22,
          lineNumbersMinChars: 3,
          wordWrap: mount.clientWidth < 500 ? 'on' : 'off',
          automaticLayout: true,
          scrollBeyondLastLine: false,
          tabSize: 4,
          renderWhitespace: 'none',
          quickSuggestions: { other: true, comments: false, strings: false },
          quickSuggestionsDelay: 50,
          suggestOnTriggerCharacters: false,
          acceptSuggestionOnEnter: 'on',
          acceptSuggestionOnCommitCharacter: false,
          snippetSuggestions: 'none',
          suggestSelection: 'first',
          tabCompletion: 'off',
          wordBasedSuggestions: 'currentDocument',
          // 光标移动时不发起异步引用查找，保留显式选中文本后的同词高亮。
          occurrencesHighlight: 'off',
          selectionHighlight: true,
          parameterHints: { enabled: false },
          inlineSuggest: { enabled: false },
          autoIndent: 'full',
          matchBrackets: 'always',
          autoClosingBrackets: 'always',
          autoClosingQuotes: 'always',
          bracketPairColorization: { enabled: true },
          suggest: {
            showWords: true,
            showSnippets: false,
            preview: false,
            insertMode: 'insert',
            filterGraceful: false,
          },
          renderLineHighlight: 'line',
          smoothScrolling: true,
          cursorSmoothCaretAnimation: 'off',
          padding: { top: 10, bottom: 10 },
        });
        let wrapped = mount.clientWidth < 500;
        editor.onDidLayoutChange(({ width }) => {
          if (!width || wrapped === width < 500) return;
          wrapped = width < 500;
          editor.updateOptions({ wordWrap: wrapped ? 'on' : 'off' });
        });
        let debugDecs = [];
        let bpDecs = [];
        const renderDecorations = () => {
          const maxLine = model.getLineCount();
          for (const ln of [...breakpoints]) {
            if (ln < 1 || ln > maxLine) breakpoints.delete(ln);
          }
          bpDecs = editor.deltaDecorations(
            bpDecs,
            [...breakpoints].map(ln => ({
              range: new monaco.Range(ln, 1, ln, 1),
              options: {
                isWholeLine: false,
                glyphMarginClassName: 'debug-bp-dot',
                glyphMarginHoverMessage: { value: '断点（点击移除）' },
              },
            })),
          );
          debugDecs = editor.deltaDecorations(
            debugDecs,
            currentDebugLine && currentDebugLine >= 1 && currentDebugLine <= maxLine
              ? [
                  {
                    range: new monaco.Range(currentDebugLine, 1, currentDebugLine, 1),
                    options: {
                      isWholeLine: true,
                      className: 'debug-active-line',
                      glyphMarginClassName: 'debug-active-arrow',
                    },
                  },
                ]
              : [],
          );
        };
        const mouseDisposable = editor.onMouseDown(e => {
          if (e.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN && e.target.position) {
            const ln = e.target.position.lineNumber;
            if (breakpoints.has(ln)) breakpoints.delete(ln);
            else breakpoints.add(ln);
            renderDecorations();
          }
        });
        contentDisposable = editor.onDidChangeModelContent(() => {
          currentValue = editor.getValue();
          if (typeof onChange === 'function') onChange(currentValue);
        });
        backend = { monaco, mount, model, editor, contentDisposable, mouseDisposable, renderDecorations };
        syncInputType();
        renderDecorations();
        applyMonacoError();

        textarea.removeEventListener('input', emitChange);
        textarea.removeEventListener('keydown', handleIndentKeydown);
        retryButton.removeEventListener('click', retry);
        textarea.remove();
        retryButton.remove();
        restoreContainerPosition();
        return true;
      } catch (error) {
        if (backend && backend.mount === mount) backend = null;
        if (contentDisposable) contentDisposable.dispose();
        if (editor) editor.dispose();
        if (model) model.dispose();
        mount.remove();
        showRetry(error);
        return false;
      }
    })();

    upgradePromise = operation;
    operation.finally(() => {
      if (upgradePromise === operation) upgradePromise = null;
    });
    return operation;
  }

  function retry() {
    return upgrade();
  }

  retryButton.addEventListener('click', retry);

  const api = {
    getValue: () => (backend ? backend.editor.getValue() : textarea.value),
    focus: () => (backend ? backend.editor : textarea).focus(),
    // 载入历史版本是一次可撤销的编辑，不重建当前文档。
    replaceCode: code => {
      if (!backend) {
        textarea.value = code;
        emitChange();
        return;
      }
      const { editor, model } = backend;
      editor.pushUndoStop();
      editor.executeEdits('submission', [{ range: model.getFullModelRange(), text: code }]);
      editor.pushUndoStop();
      editor.setPosition({ lineNumber: 1, column: 1 });
      editor.setScrollTop(0);
    },
    setValue: nextValue => {
      currentValue = String(nextValue ?? '');
      if (backend) backend.editor.setValue(currentValue);
      else textarea.value = currentValue;
    },
    setLanguage: (nextLanguage, useInput = false) => {
      currentLanguage = nextLanguage;
      legacyInput = useInput;
      syncInputType();
      if (backend) backend.monaco.editor.setModelLanguage(backend.model, currentLanguage);
    },
    setError: (line, message, { reveal = true } = {}) => {
      currentError = line ? { line, message, reveal } : null;
      if (backend) applyMonacoError();
      else applyFallbackError();
    },
    clearError: () => {
      if (!currentError) return;
      currentError = null;
      if (backend) backend.monaco.editor.setModelMarkers(backend.model, 'judge', []);
      else applyFallbackError();
    },
    getBreakpoints: () => new Set(breakpoints),
    setDebugLine: line => {
      currentDebugLine = line || null;
      if (backend) {
        backend.renderDecorations();
        if (currentDebugLine) backend.editor.revealLineInCenterIfOutsideViewport(currentDebugLine);
      }
    },
    clearDebugLine: () => {
      currentDebugLine = null;
      if (backend) backend.renderDecorations();
    },
    layout: () => backend?.editor.layout(),
    retry,
    upgrade,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      inputLib?.dispose();

      textarea.removeEventListener('input', emitChange);
      textarea.removeEventListener('keydown', handleIndentKeydown);
      retryButton.removeEventListener('click', retry);
      textarea.remove();
      retryButton.remove();
      restoreContainerPosition();

      if (!backend) return;
      const { monaco, mount, model, editor, contentDisposable, mouseDisposable } = backend;
      backend = null;
      monaco.editor.setModelMarkers(model, 'judge', []);
      contentDisposable.dispose();
      mouseDisposable?.dispose();
      editor.dispose();
      model.dispose();
      mount.remove();
    },
  };

  // 首次加载在后台进行；接口立即可用，因此调用方可在加载完成前安全 dispose。
  // lazy 模式下跳过预加载，等调用方显式触发 upgrade()。
  if (!lazy) void upgrade();
  return api;
}
