// 题目编辑器、提交记录和账号同步共用这份语言列表。
export const LANG_LABEL = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  cpp: 'C++',
  c: 'C',
  java: 'Java',
  go: 'Go',
  rust: 'Rust',
  swift: 'Swift',
};

export const NATIVE_LANGS = new Set(['cpp', 'c', 'java', 'go', 'rust', 'swift']);

// 和 JS 判题器实际捕获的五种输出保持一致，无需为刷题加载整个 DOM 类型库。
export const TS_CONSOLE = `type Console = Record<'log' | 'error' | 'warn' | 'info' | 'debug', (...values: unknown[]) => void>;
declare const console: Console;`;
