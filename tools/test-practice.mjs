// 在内存中检查题单、备份兼容性与各语言模板，不调用外部网站。
import assert from 'node:assert/strict';
import ts from 'typescript';
import { problems, loadProblem } from '../problems/index.js';
import { officialProblemIds } from '../js/studyplan.js';
import { rankings, updated } from '../js/codetop-data.js';
import { codeTopRows } from '../js/views/list.js';
import { loadSolutionGuide } from '../js/components/solution-guide.js';
import { guides } from '../js/solution-guides.js';
import { starterCode } from '../js/templates.js';
import { LANG_LABEL, NATIVE_LANGS, TS_CONSOLE } from '../js/languages.js';
import { nativeJob } from '../js/core/native.js';
import { snake } from '../js/core/signature.js';
import { validSubmission } from './local-judge.js';
import * as store from '../js/store.js';

assert.match(updated, /^\d{4}-\d{2}-\d{2}$/);
assert.equal(snake('mergeKLists'), 'merge_k_lists');
assert.equal(snake('solveNQueens'), 'solve_n_queens');
assert.equal(snake('isValidBST'), 'is_valid_bst');
assert.deepEqual(new Set(Object.keys(rankings[0].frequency).map(Number)), officialProblemIds);
assert.ok(Object.keys(rankings).length > 1);
for (const [company, { name, frequency }] of Object.entries(rankings)) {
  const rows = codeTopRows(problems, company);
  assert.ok(name && rows.length > 0);
  assert.equal(rows.length, Object.keys(frequency).length);
  for (const [i, p] of rows.entries()) {
    assert.ok(officialProblemIds.has(p.id));
    assert.ok(Number.isSafeInteger(p.frequency) && p.frequency > 0 && p.frequency === frequency[p.id]);
    const prev = rows[i - 1];
    assert.ok(!prev || prev.frequency > p.frequency || (prev.frequency === p.frequency && prev.id < p.id));
  }
  const medium = codeTopRows(problems.filter(p => p.difficulty === 'medium'), company);
  assert.deepEqual(medium, rows.filter(p => p.difficulty === 'medium'));
}
assert.deepEqual(codeTopRows(problems, 'unknown'), codeTopRows(problems, '0'));
assert.ok(problems.every(p => !Object.hasOwn(p, 'frequency')));

const entries = new Map();
store.bindRecordStorage({
  entries: () => entries.entries(),
  getItem: key => entries.get(key) ?? null,
  setItem: (key, value) => entries.set(key, value),
  removeItem: key => entries.delete(key),
});
const old = store.exportAll();
delete old.data.preferences.listFilters.company;
store.setListView('codetop');
store.setListFilters({ company: '1', status: 'solved' });
const current = store.exportAll();
store.importAll(old);
assert.equal(store.getListFilters().company, '0');
store.importAll(current);
assert.equal(store.getListView(), 'codetop');
assert.equal(store.getListFilters().company, '1');
assert.equal(store.getListFilters().status, 'solved');

const scripts = [TS_CONSOLE];
const articles = new Set();
for (const id of officialProblemIds) {
  const p = await loadProblem(id);
  const guide = guides[id];
  assert.ok(guide?.question && guide.reason && guide.example && guide.pitfall, '讲解缺失 #' + id);
  assert.match(guide.article, /^[a-z0-9-]+$/);
  articles.add(guide.article);
  const html = await loadSolutionGuide(p);
  assert.ok(html.includes(`https://leetcode.cn/problems/${p.slug}/solution/${guide.article}/`));
  assert.ok(!html.includes('`') && !html.includes('undefined'), '讲解格式异常 #' + id);
  for (const lang of Object.keys(LANG_LABEL)) {
    const core = starterCode(p, 'core', lang);
    const acm = starterCode(p, 'acm', lang);
    assert.ok(core?.trim() && acm?.trim() && core !== acm, `${lang} #${id} 缺少独立的双模式模板`);
    if (NATIVE_LANGS.has(lang) && lang !== 'cpp') {
      const { source, inputs } = await nativeJob(lang, p, core);
      assert.ok(!source.includes('undefined') && validSubmission({ lang, source, inputs }), `${lang} #${id} 判题程序无效`);
    }
  }
  assert.match(starterCode(p, 'acm', 'rust'), /fn main\(/);
  assert.match(starterCode(p, 'acm', 'c'), /int main\(/);
  const core = starterCode(p, 'core', 'typescript');
  const acm = starterCode(p, 'acm', 'typescript');
  assert.ok(core && acm);
  scripts.push(`function core${id}() {\n${core}\nreturn ${p.className || p.functionName};\n}`,
    `function acm${id}(input: string, console: Console) {\n${acm}\n}`);
}
assert.equal(articles.size, officialProblemIds.size);

// 一次类型检查覆盖全部模板，函数作用域与判题器相同。
const options = { target: ts.ScriptTarget.ES2022, lib: ['lib.es2022.d.ts'], noEmit: true, noResolve: true, skipLibCheck: true };
const host = ts.createCompilerHost(options);
const readSource = host.getSourceFile.bind(host);
host.getSourceFile = (file, ...args) => file === 'templates.ts'
  ? ts.createSourceFile(file, scripts.join('\n'), options.target)
  : readSource(file, ...args);
const diagnostics = ts.getPreEmitDiagnostics(ts.createProgram(['templates.ts'], options, host));
assert.equal(diagnostics.length, 0, ts.formatDiagnostics(diagnostics, host));
console.log(`通过 ${articles.size} 份讲解、${Object.keys(LANG_LABEL).length} 种语言的双模式模板、${Object.keys(rankings).length - 1} 家公司的题单和新旧备份兼容性检查`);
