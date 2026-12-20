import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.slice(2).includes('--check');
const unknownArgs = process.argv.slice(2).filter((arg) => arg !== '--check');

if (unknownArgs.length) {
  console.error(`未知参数: ${unknownArgs.join(' ')}`);
  process.exit(2);
}

const byFileName = (a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0);

async function loadEntries(directory) {
  const dir = resolve(root, directory);
  const names = (await readdir(dir))
    .filter((name) => name.endsWith('.js') && name !== 'index.js')
    .sort();
  const entries = [];
  for (const file of names) {
    const url = pathToFileURL(resolve(dir, file));
    url.searchParams.set('manifest', '1');
    const value = (await import(url.href)).default;
    if (!value || typeof value !== 'object') throw new Error(`${directory}/${file} 没有默认导出对象`);
    entries.push({ file: `./${file}`, value });
  }
  return entries;
}

function assertUnique(entries, key, label) {
  const seen = new Set();
  for (const entry of entries) {
    const value = entry.value[key];
    if (value === undefined || value === null || value === '') throw new Error(`${entry.file} 缺少 ${key}`);
    if (seen.has(value)) throw new Error(`${label}重复: ${value}`);
    seen.add(value);
  }
}

function compact(value) {
  return JSON.stringify(value);
}

function problemSource(entries) {
  const sorted = [...entries].sort((a, b) => a.value.id - b.value.id || byFileName(a, b));
  assertUnique(sorted, 'id', '题号');
  assertUnique(sorted, 'slug', '题目 slug');
  const metadata = sorted.map(({ value }) => ({
    id: value.id,
    title: value.title,
    slug: value.slug,
    difficulty: value.difficulty,
    tags: value.tags,
  }));
  const tags = [...new Set(metadata.flatMap((problem) => problem.tags))].sort();
  return `// 题目轻量索引（由 scripts/generate-manifests.mjs 生成，请勿手改）\n\nexport const problems = [\n${metadata.map((item) => `  ${compact(item)},`).join('\n')}\n];\n\nexport const allTags = ${compact(tags)};\n\nconst problemLoaders = new Map([\n${sorted.map(({ file, value }) => `  [${value.id}, () => import('${file}')],`).join('\n')}\n]);\n\nexport async function loadProblem(id) {\n  const numericId = Number(id);\n  const loader = problemLoaders.get(numericId);\n  if (!loader) throw new Error(\`题目不存在: \${id}\`);\n  return (await loader()).default;\n}\n`;
}

async function update(path, expected) {
  let current = '';
  try {
    current = await readFile(path, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (current.replace(/\r\n/g, '\n') === expected) return false;
  if (checkOnly) {
    console.error(`${relative(root, path)} 不是最新生成结果`);
    process.exitCode = 1;
    return true;
  }
  await writeFile(path, expected);
  console.log(`已生成 ${relative(root, path)}`);
  return true;
}

const problemEntries = await loadEntries('problems');
await update(resolve(root, 'problems/index.js'), problemSource(problemEntries));

if (checkOnly && !process.exitCode) console.log('manifest 已是最新状态');
