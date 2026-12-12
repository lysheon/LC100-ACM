#!/usr/bin/env node
// 一键拉取离线依赖（Monaco Editor 与 Pyodide 运行时）到 vendor/ 目录
// 用法：npm run fetch-vendor

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.28.2/full/';
const PYODIDE_FILES = [
  'pyodide.js',
  'pyodide.asm.js',
  'pyodide.asm.wasm',
  'pyodide-lock.json',
  'python_stdlib.zip',
];

const MONACO_BASE = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs/';
const MONACO_FILES = [
  'loader.js',
  'editor/editor.main.js',
  'editor/editor.main.css',
  'base/browser/ui/codicons/codicon/codicon.ttf',
  'base/worker/workerMain.js',
  'basic-languages/python/python.js',
  'basic-languages/cpp/cpp.js',
  'basic-languages/java/java.js',
  'basic-languages/go/go.js',
  'basic-languages/rust/rust.js',
  'basic-languages/swift/swift.js',
  'basic-languages/typescript/typescript.js',
  'basic-languages/javascript/javascript.js',
  'language/typescript/tsMode.js',
  'language/typescript/tsWorker.js',
];

async function download(url, dest) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status} ${url}`);
  const buf = Buffer.from(await resp.arrayBuffer());
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, buf);
  return buf.byteLength;
}

async function fetchGroup(name, base, files, outDir) {
  console.log(`\n正在拉取 ${name}…`);
  let total = 0;
  for (const rel of files) {
    const size = await download(base + rel, path.join(ROOT, outDir, rel));
    total += size;
    console.log(`  ✓ ${outDir}/${rel} (${(size / 1024).toFixed(1)} KiB)`);
  }
  console.log(`${name} 完成，共 ${(total / 1024 / 1024).toFixed(2)} MiB`);
}

try {
  await fetchGroup('Pyodide 0.28.2', PYODIDE_BASE, PYODIDE_FILES, 'vendor/pyodide');
  await fetchGroup('Monaco Editor 0.52.2', MONACO_BASE, MONACO_FILES, 'vendor/monaco/vs');
  console.log('\n全部离线依赖已就绪，现在断网也能正常使用 Python 判题与代码编辑器。');
} catch (err) {
  console.error('\n拉取失败：', err?.message || err);
  process.exit(1);
}
