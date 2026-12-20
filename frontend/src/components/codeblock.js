import { escapeHtml } from '../utils/html.js';
// 统一的多语言标签代码块组件（LeetCode 风格：语言栏分隔 + 语法高亮 + 右上角复制图标）

const COPY_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHECK_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

const KEYWORDS = {
  python: new Set([
    'False',
    'None',
    'True',
    'and',
    'as',
    'assert',
    'async',
    'await',
    'break',
    'class',
    'continue',
    'def',
    'del',
    'elif',
    'else',
    'except',
    'finally',
    'for',
    'from',
    'global',
    'if',
    'import',
    'in',
    'is',
    'lambda',
    'nonlocal',
    'not',
    'or',
    'pass',
    'raise',
    'return',
    'try',
    'while',
    'with',
    'yield',
  ]),
  javascript: new Set([
    'async',
    'await',
    'break',
    'case',
    'catch',
    'class',
    'const',
    'continue',
    'default',
    'delete',
    'do',
    'else',
    'export',
    'extends',
    'false',
    'finally',
    'for',
    'from',
    'function',
    'if',
    'import',
    'in',
    'instanceof',
    'let',
    'new',
    'null',
    'of',
    'return',
    'static',
    'super',
    'switch',
    'this',
    'throw',
    'true',
    'try',
    'typeof',
    'undefined',
    'var',
    'void',
    'while',
    'yield',
  ]),
  cpp: new Set([
    'auto',
    'bool',
    'break',
    'case',
    'catch',
    'char',
    'class',
    'const',
    'constexpr',
    'continue',
    'default',
    'delete',
    'do',
    'double',
    'else',
    'enum',
    'explicit',
    'extern',
    'false',
    'float',
    'for',
    'friend',
    'if',
    'inline',
    'int',
    'long',
    'mutable',
    'namespace',
    'new',
    'noexcept',
    'nullptr',
    'operator',
    'override',
    'private',
    'protected',
    'public',
    'return',
    'short',
    'signed',
    'sizeof',
    'static',
    'struct',
    'switch',
    'template',
    'this',
    'throw',
    'true',
    'try',
    'typedef',
    'typename',
    'union',
    'unsigned',
    'using',
    'virtual',
    'void',
    'volatile',
    'while',
  ]),
  java: new Set([
    'abstract',
    'boolean',
    'break',
    'byte',
    'case',
    'catch',
    'char',
    'class',
    'continue',
    'default',
    'do',
    'double',
    'else',
    'enum',
    'extends',
    'false',
    'final',
    'finally',
    'float',
    'for',
    'if',
    'implements',
    'import',
    'instanceof',
    'int',
    'interface',
    'long',
    'new',
    'null',
    'package',
    'private',
    'protected',
    'public',
    'return',
    'short',
    'static',
    'super',
    'switch',
    'this',
    'throw',
    'throws',
    'true',
    'try',
    'void',
    'while',
  ]),
  go: new Set([
    'break',
    'case',
    'chan',
    'const',
    'continue',
    'default',
    'defer',
    'else',
    'fallthrough',
    'false',
    'for',
    'func',
    'go',
    'goto',
    'if',
    'import',
    'interface',
    'map',
    'nil',
    'package',
    'range',
    'return',
    'select',
    'struct',
    'switch',
    'true',
    'type',
    'var',
  ]),
};

const BUILTINS = {
  python: new Set([
    'abs',
    'all',
    'any',
    'bin',
    'bool',
    'bytearray',
    'bytes',
    'chr',
    'dict',
    'divmod',
    'enumerate',
    'filter',
    'float',
    'frozenset',
    'getattr',
    'hasattr',
    'hash',
    'hex',
    'id',
    'input',
    'int',
    'isinstance',
    'issubclass',
    'iter',
    'len',
    'list',
    'map',
    'max',
    'min',
    'next',
    'object',
    'oct',
    'open',
    'ord',
    'pow',
    'print',
    'range',
    'repr',
    'reversed',
    'round',
    'self',
    'set',
    'setattr',
    'slice',
    'sorted',
    'str',
    'sum',
    'super',
    'tuple',
    'type',
    'zip',
    'List',
    'Dict',
    'Set',
    'Tuple',
    'Optional',
    'Any',
    'Callable',
    'Deque',
    'defaultdict',
    'deque',
    'Counter',
    'heapq',
    'bisect',
    'math',
    'inf',
  ]),
  javascript: new Set([
    'Array',
    'BigInt',
    'Boolean',
    'Date',
    'Error',
    'Infinity',
    'JSON',
    'Map',
    'Math',
    'NaN',
    'Number',
    'Object',
    'Promise',
    'RegExp',
    'Set',
    'String',
    'Symbol',
    'console',
    'isFinite',
    'isNaN',
    'parseFloat',
    'parseInt',
  ]),
  cpp: new Set([
    'std',
    'string',
    'vector',
    'unordered_map',
    'unordered_set',
    'map',
    'set',
    'queue',
    'deque',
    'stack',
    'priority_queue',
    'pair',
    'tuple',
    'array',
    'list',
    'bitset',
    'cin',
    'cout',
    'cerr',
    'endl',
    'max',
    'min',
    'swap',
    'sort',
    'reverse',
    'lower_bound',
    'upper_bound',
    'abs',
    'INT_MAX',
    'INT_MIN',
    'LLONG_MAX',
    'LLONG_MIN',
    'size_t',
    'uint32_t',
    'int64_t',
    'TreeNode',
    'ListNode',
    'algorithm',
    'numeric',
    'cmath',
    'climits',
    'cstring',
    'utility',
    'functional',
    'sstream',
    'iostream',
    'iomanip',
  ]),
  java: new Set([
    'String',
    'Integer',
    'Long',
    'Double',
    'Boolean',
    'Character',
    'Math',
    'Arrays',
    'Collections',
    'List',
    'ArrayList',
    'LinkedList',
    'Map',
    'HashMap',
    'Set',
    'HashSet',
    'Queue',
    'Deque',
    'ArrayDeque',
    'PriorityQueue',
    'Stack',
    'StringBuilder',
    'System',
    'TreeNode',
    'ListNode',
  ]),
  go: new Set([
    'append',
    'cap',
    'close',
    'copy',
    'delete',
    'len',
    'make',
    'max',
    'min',
    'new',
    'panic',
    'recover',
    'int',
    'int32',
    'int64',
    'uint',
    'float64',
    'string',
    'byte',
    'rune',
    'bool',
    'error',
  ]),
};

const PY_TOKEN_RE =
  /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b0[xXbBoO][\da-fA-F_]+\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|@\w+|\b[A-Za-z_]\w*\b)/g;
const CLANG_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|^\s*#\s*[a-zA-Z_]\w*|\b0[xX][\da-fA-F]+[uUlL]*\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[uUlLfF]*\b|\b[A-Za-z_]\w*\b)/gm;

export function highlightCode(code, lang = 'python') {
  const src = String(code ?? '');
  if (!src) return '';
  const isPy = lang === 'python';
  const re = new RegExp(isPy ? PY_TOKEN_RE.source : CLANG_TOKEN_RE.source, isPy ? 'g' : 'gm');
  const kws = KEYWORDS[lang] || KEYWORDS.python;
  const bis = BUILTINS[lang] || BUILTINS.python;

  let out = '';
  let lastIdx = 0;
  let prevKw = '';
  let match;

  while ((match = re.exec(src)) !== null) {
    const start = match.index;
    if (start > lastIdx) {
      out += escapeHtml(src.slice(lastIdx, start));
    }
    const tok = match[0];
    const end = re.lastIndex;
    lastIdx = end;

    if ((isPy && tok[0] === '#') || (!isPy && (tok.startsWith('//') || tok.startsWith('/*')))) {
      out += `<span class="tok-cmt">${escapeHtml(tok)}</span>`;
      prevKw = '';
    } else if (tok[0] === '"' || tok[0] === "'" || tok[0] === '`') {
      out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
      prevKw = '';
    } else if (!isPy && /^\s*#/.test(tok)) {
      out += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
      prevKw = '';
    } else if (isPy && tok[0] === '@') {
      out += `<span class="tok-fn">${escapeHtml(tok)}</span>`;
      prevKw = '';
    } else if (/^\d/.test(tok)) {
      out += `<span class="tok-num">${escapeHtml(tok)}</span>`;
      prevKw = '';
    } else if (kws.has(tok)) {
      out += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
      prevKw =
        tok === 'def' || tok === 'class' || tok === 'function' || tok === 'struct' || tok === 'func'
          ? tok
          : '';
    } else if (prevKw) {
      out += `<span class="tok-fn">${escapeHtml(tok)}</span>`;
      prevKw = '';
    } else if (bis.has(tok)) {
      out += `<span class="tok-bi">${escapeHtml(tok)}</span>`;
      prevKw = '';
    } else {
      // 若紧跟 '(' 则按函数调用高亮
      let nextCharIdx = end;
      while (nextCharIdx < src.length && src[nextCharIdx] === ' ') nextCharIdx++;
      if (src[nextCharIdx] === '(') {
        out += `<span class="tok-fn">${escapeHtml(tok)}</span>`;
      } else {
        out += escapeHtml(tok);
      }
      prevKw = '';
    }
  }

  if (lastIdx < src.length) {
    out += escapeHtml(src.slice(lastIdx));
  }
  return out;
}

export function renderTabbedCodeBlock({ tabs, activeId, extraHtml = '', groupId = 'sol' }) {
  const validTabs = (tabs || []).filter(t => t && typeof t.code === 'string' && t.code.length > 0);
  if (!validTabs.length) return '';
  const active = validTabs.find(t => t.id === activeId) || validTabs[0];

  const tabBtns = validTabs
    .map((tab, idx) => {
      const isSelected = tab.id === active.id;
      const sep = idx > 0 ? '<span class="code-tab-sep" aria-hidden="true"></span>' : '';
      return `${sep}<button type="button" role="tab" class="code-tab${isSelected ? ' active' : ''}" data-code-tab="${escapeHtml(tab.id)}" aria-selected="${isSelected}">${escapeHtml(tab.label)}</button>`;
    })
    .join('');

  return `
    <div class="code-tabs-card" data-code-group="${escapeHtml(groupId)}">
      <div class="code-tabs-head">
        <div class="code-tabs-list" role="tablist" aria-label="代码语言切换">${tabBtns}</div>
        ${extraHtml ? `<div class="code-tabs-meta">${extraHtml}</div>` : ''}
      </div>
      <div class="code-tabs-body">
        <button type="button" class="code-copy-icon" data-copy-code title="复制代码" aria-label="复制代码">${COPY_SVG}</button>
        <pre class="code-tabs-pre"><code>${highlightCode(active.code, active.lang)}</code></pre>
      </div>
    </div>`;
}

export function bindCodeCopy(root, isDisposed = () => false) {
  if (!root) return;
  root.querySelectorAll('[data-copy-code]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const host = btn.closest('.code-tabs-card, .code-with-copy');
      const code = host?.querySelector('code')?.textContent || '';
      const isIconBtn = btn.classList.contains('code-copy-icon');
      try {
        await navigator.clipboard.writeText(code);
        if (isIconBtn) {
          btn.innerHTML = CHECK_SVG;
          btn.classList.add('copied');
          btn.title = '已复制';
        } else {
          btn.textContent = '已复制 ✓';
        }
      } catch {
        if (!isIconBtn) btn.textContent = '复制失败';
      }
      setTimeout(() => {
        if (isDisposed()) return;
        if (isIconBtn) {
          btn.innerHTML = COPY_SVG;
          btn.classList.remove('copied');
          btn.title = '复制代码';
        } else {
          btn.textContent = '复制';
        }
      }, 1500);
    });
  });
}
