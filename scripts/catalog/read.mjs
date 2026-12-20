import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const catalog = fileURLToPath(new URL('../../problems/catalog/', import.meta.url));
export const directoryName = ({ id, slug }) => String(id).padStart(4, '0') + '-' + slug;

const extensions = {
  python: 'py',
  javascript: 'js',
  cpp: 'cpp',
  typescript: 'ts',
  c: 'c',
  java: 'java',
  go: 'go',
  swift: 'swift',
  rust: 'rs',
};
const languages = new Map(Object.entries(extensions).map(([lang, ext]) => ['solution.' + ext, lang]));
const text = async name => (await readFile(name, 'utf8')).replace(/\r\n?/g, '\n');

async function readCode(dir) {
  const code = {};
  for (const file of (await readdir(dir)).sort()) {
    const lang = languages.get(file);
    if (lang) code[lang] = await text(join(dir, file));
  }
  return code;
}

function readGuide(markdown) {
  const expected = ['核心思路', '详细讲解', '思考', '推导', '演算', '易错点'];
  const parts = markdown
    .replace(/\n$/, '')
    .split(/(?:^|\n\n)## (核心思路|详细讲解|思考|推导|演算|易错点)\n\n/);
  if (
    parts.length !== expected.length * 2 + 1 ||
    expected.some((title, i) => parts[2 * i + 1] !== title || !parts[2 * i + 2].trim())
  ) {
    throw new Error('solution.md 缺少讲解段落，依次需要 ' + expected.join('、'));
  }
  const [, , idea, , explanation, , question, , reason, , example, , pitfall] = parts;
  return { idea, explanation, guide: { question, reason, example, pitfall } };
}

export async function readEntry(name) {
  const dir = join(catalog, name);
  const file = key => text(join(dir, key));
  const json = async key => JSON.parse(await file(key + '.json'));
  const module = await import(pathToFileURL(join(dir, 'problem.js')).href);
  const { inputFormat, ...metadata } = module.default;
  if (
    !Number.isSafeInteger(metadata.id) ||
    metadata.id <= 0 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.slug) ||
    directoryName(metadata) !== name
  ) {
    throw new Error('题号、slug 与目录名称不一致');
  }
  const [description, hints, cases, guideText, references, pySolutions, coreTemplates, core, acm] =
    await Promise.all([
      file('description.md'),
      json('hints'),
      json('cases'),
      file('solution.md'),
      json('references'),
      json('approaches'),
      readCode(join(dir, 'templates')),
      readCode(join(dir, 'solutions', 'core')),
      readCode(join(dir, 'solutions', 'acm')),
    ]);
  const { guide, idea, explanation } = readGuide(guideText);
  if (references.slug !== metadata.slug || !references.updated || !Array.isArray(references.articles))
    throw new Error('题解链接与题目不符');
  for (const approach of pySolutions.approaches) {
    if (!/^[a-z0-9-]+\.py$/.test(approach.file))
      throw new Error('解法必须引用 solutions/core 中的 Python 文件');
    approach.code = await file('solutions/core/' + approach.file);
    delete approach.file;
  }
  const problem = {
    ...metadata,
    hints,
    description,
    tests: cases.core,
    acmTests: cases.acm,
    templates: { core: coreTemplates, acm: { inputFormat } },
    solutions: { core, acm },
    idea,
    explanation,
  };
  return { problem, editorial: { guide, references, pySolutions } };
}

export async function readCatalog() {
  const dirs = (await readdir(catalog, { withFileTypes: true }))
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort();
  if (!dirs.length) throw new Error('题库为空');
  const entries = [];
  // 限制同时打开的文件数，便于在 Windows 和低文件句柄上限的 CI 环境构建。
  for (let n = 0; n < dirs.length; n += 8) {
    const batch = await Promise.all(
      dirs.slice(n, n + 8).map(async name => {
        try {
          return await readEntry(name);
        } catch (error) {
          throw new Error(name + ' / ' + error.message, { cause: error });
        }
      }),
    );
    entries.push(...batch);
  }
  return entries.sort((a, b) => a.problem.id - b.problem.id);
}
