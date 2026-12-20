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

export type Language = keyof typeof LANG_LABEL;
export const NATIVE_LANGS: ReadonlySet<Language> = new Set<Language>([
  'cpp',
  'c',
  'java',
  'go',
  'rust',
  'swift',
]);

// 和 JS 判题器实际捕获的五种输出保持一致，无需为刷题加载整个 DOM 类型库。
export const TS_CONSOLE = `type Console = Record<'log' | 'error' | 'warn' | 'info' | 'debug', (...values: unknown[]) => void>;
declare const console: Console;`;

export function isNodeLanguage(lang: string): lang is 'javascript' | 'typescript' {
  return lang === 'javascript' || lang === 'typescript';
}

// Monaco 和沙箱共用标准输入输出的类型。声明模块不会引入 fs 或 readline 变量。
export const TS_NODE =
  TS_CONSOLE +
  `
declare function require(id: 'fs' | 'node:fs'): typeof import('node:fs');
declare function require(id: 'readline' | 'node:readline'): typeof import('node:readline');
declare function require(id: string): any;
interface LCInput extends AsyncIterable<any> {
  setEncoding(encoding: string): this;
  on(event: string, handler: (...args: any[]) => void): this;
  resume(): this;
}
declare var process: {
  stdin: LCInput;
  stdout: { write(s: string): boolean };
  stderr: { write(s: string): boolean };
  exit(code?: number): never;
};
declare module 'node:fs' {
  export function readFileSync(path: number | string, encoding: string | { encoding: string }): string;
  export function readFileSync(path: number | string): Uint8Array & { toString(encoding?: string): string };
  export function writeFileSync(path: number | string, data: string): void;
}
declare module 'fs' { export * from 'node:fs'; }
declare module 'node:readline' {
  export interface Interface extends AsyncIterable<string> {
    on(event: 'line', listener: (line: string) => void): this;
    on(event: 'close', listener: () => void): this;
    close(): void;
  }
  export function createInterface(options: { input: LCInput, output?: unknown, terminal?: boolean, crlfDelay?: number }): Interface;
  export function createInterface(input: LCInput, output?: unknown): Interface;
}
declare module 'readline' { export * from 'node:readline'; }
`;
