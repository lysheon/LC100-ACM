import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { readCatalog } from './catalog/read.mjs';

const args = process.argv.slice(2);
if (args.some(arg => arg !== '--check')) throw new Error('只支持 --check');
const checkOnly = args.includes('--check');
const root = new URL('../problems/generated/', import.meta.url);
const entries = await readCatalog();
const outputs = new Map();
const metadata = entries.map(({ problem: { id, title, slug, difficulty, tags } }) => ({
  id,
  title,
  slug,
  difficulty,
  tags,
}));
for (const key of ['id', 'title', 'slug']) {
  const seen = new Set();
  for (const item of metadata) {
    if (!item[key] || seen.has(item[key])) throw new Error('题库字段缺失或重复 ' + key + ' ' + item[key]);
    seen.add(item[key]);
  }
}
const allTags = [...new Set(metadata.flatMap(item => item.tags))].sort();
const indexes = [
  '// 由 npm run generate 生成。源文件在 problems/catalog。',
  'export const problems = ' + JSON.stringify(metadata) + ';',
  'export const allTags = ' + JSON.stringify(allTags) + ';',
];
for (const type of ['problem', 'editorial']) {
  indexes.push('export const ' + type + 'Loaders = new Map([');
  for (const entry of entries) {
    const { id } = entry.problem;
    const file = type + '-' + id + '.js';
    outputs.set(file, 'export default ' + JSON.stringify(entry[type]) + ';\n');
    indexes.push('  [' + id + ", () => import('./" + file + "')],");
  }
  indexes.push(']);');
}
outputs.set('index.js', indexes.join('\n') + '\n');
if (!checkOnly) await mkdir(root, { recursive: true });
const files = await readdir(root);
const stale = [];
for (const [name, source] of outputs) {
  const path = new URL(name, root);
  if (files.includes(name) && (await readFile(path, 'utf8')) === source) continue;
  stale.push(name);
  if (!checkOnly) await writeFile(path, source);
}
for (const name of files) {
  if (!/^(problem|editorial)-\d+\.js$/.test(name) || outputs.has(name)) continue;
  stale.push(name);
  if (!checkOnly) await unlink(new URL(name, root));
}
if (checkOnly && stale.length)
  throw new Error('题库构建产物已过期，运行 npm run generate。' + stale.slice(0, 5).join(', '));
console.log('题库 ' + entries.length + ' 题，更新 ' + stale.length + ' 个文件');
