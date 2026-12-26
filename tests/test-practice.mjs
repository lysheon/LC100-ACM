// 在内存中检查题单、备份兼容性与各语言模板，不调用外部网站。
import assert from 'node:assert/strict';
import ts from 'typescript';
import { problems, loadProblem } from '../problems/index.js';
import { rankedProblemIds, officialProblemIds, codeTopExtraIds } from '../problems/collections/index.js';
import { rankings, updated } from '../problems/rankings/codetop.js';
import { codeTopRows, groupProblems, problemNavigation } from '../frontend/src/pages/home/problem-list.js';
import { problemMatcher } from '../frontend/src/pages/home/problem-search.js';
import { caseInput, problemSample } from '../judge/engine/index.js';
import { cppDiagnostics } from '../judge/languages/cpp/diagnostics.js';
import { compareAcmOutput } from '../judge/comparators/index.js';
import { MAX_HISTORY, submissionCount, submissionHistory } from '../shared/records/learning.js';
import { getSubmission, submissionKey } from '../shared/records/submissions.js';
import { captureSubmission } from '../frontend/src/pages/problem/submission.js';
import { isReviewComplete, isReviewDue, recordReview } from '../shared/records/review.js';
import { loadSolutionGuide } from '../frontend/src/components/solution-guide.js';
import { loadEditorial } from '../problems/index.js';
import { escapeHtml } from '../frontend/src/utils/markdown.js';
import { applyAction } from '../shared/records/account-actions.js';
import { starterCode, editorDraft, NODE_DRAFT } from '../judge/engine/templates.js';
import { LANG_LABEL, NATIVE_LANGS, TS_NODE } from '../shared/languages.js';
import { nativeJob } from '../judge/engine/native.js';
import { snake } from '../judge/engine/signature.js';
import { validSubmission } from '../judge/runners/local.js';
import * as store from '../shared/records/index.js';

assert.equal(officialProblemIds.size, 100);
assert.equal(codeTopExtraIds.size, 21);
assert.equal(rankedProblemIds.size, 121);
assert.match(problemNavigation(problems, 103, 'plan').title, /CodeTop/);
assert.match(updated, /^\d{4}-\d{2}-\d{2}$/);
assert.equal(snake('mergeKLists'), 'merge_k_lists');
assert.equal(snake('solveNQueens'), 'solve_n_queens');
assert.equal(snake('isValidBST'), 'is_valid_bst');
assert.deepEqual(new Set(Object.keys(rankings[0].frequency).map(Number)), rankedProblemIds);
assert.ok(Object.keys(rankings).length > 1);
for (const [company, { name, frequency }] of Object.entries(rankings)) {
  const rows = codeTopRows(problems, company);
  assert.ok(name && rows.length > 0);
  assert.equal(rows.length, Object.keys(frequency).length);
  for (const [i, p] of rows.entries()) {
    assert.ok(rankedProblemIds.has(p.id));
    assert.ok(Number.isSafeInteger(p.frequency) && p.frequency > 0 && p.frequency === frequency[p.id]);
    const prev = rows[i - 1];
    assert.ok(!prev || prev.frequency > p.frequency || (prev.frequency === p.frequency && prev.id < p.id));
  }
  const medium = codeTopRows(
    problems.filter(p => p.difficulty === 'medium'),
    company,
  );
  assert.deepEqual(
    medium,
    rows.filter(p => p.difficulty === 'medium'),
  );
  const queue = { view: 'codetop', company, ids: medium.map(p => p.id) };
  if (medium.length) {
    const nav = problemNavigation(problems, medium[0].id, 'plan', '0', queue);
    assert.deepEqual(nav.groups[0].list, medium);
    assert.equal(nav.next?.id, medium[1]?.id);
  }
}
assert.deepEqual(codeTopRows(problems, 'unknown'), codeTopRows(problems, '0'));
assert.ok(problems.every(p => !Object.hasOwn(p, 'frequency')));
for (const q of [
  '1',
  '#1',
  'LC 1',
  '两数 之和',
  'Two Sum',
  'two_sum',
  'twoSum',
  'https://leetcode.cn/problems/two-sum/description/',
]) {
  assert.deepEqual(
    problems.filter(problemMatcher(q)).map(p => p.id),
    [1],
    q,
  );
}
assert.equal(problemNavigation(problems, 1, 'plan').next.id, 49);
const reviewNav = problemNavigation(problems, 20, 'plan', '0', null, [20, 21]);
assert.equal(reviewNav.next.id, 21);
assert.equal(reviewNav.groups[0].list.length, 2);
assert.equal(problemNavigation(problems, 20, 'plan').next.id, 155);
const completed = recordReview({ stage: 2 }, true);
assert.equal(isReviewComplete(completed), true);
assert.equal(isReviewDue(completed), false);
assert.equal(isReviewComplete(null), false);
for (const view of ['plan', 'diff', 'tags', 'flat']) {
  const rows = groupProblems(problems, view).flatMap(g => g.list);
  assert.deepEqual(
    new Set(rows.map(p => p.id)),
    new Set(problems.filter(p => !codeTopExtraIds.has(p.id)).map(p => p.id)),
  );
  for (const [i, p] of rows.entries()) {
    const nav = problemNavigation(problems, p.id, view);
    assert.equal(nav.prev?.id, rows[i - 1]?.id);
    assert.equal(nav.next?.id, rows[i + 1]?.id);
  }
}

const entries = new Map();
store.bindRecordStorage({
  entries: () => entries.entries(),
  getItem: key => entries.get(key) ?? null,
  setItem: (key, value) => entries.set(key, value),
  removeItem: key => entries.delete(key),
});
const old = store.exportAll();
const sample = await loadProblem(1);
for (const lang of Object.keys(LANG_LABEL)) {
  for (const mode of ['core', 'acm']) {
    for (const saved of ['old draft', ''])
      assert.equal(editorDraft(sample, mode, lang, () => saved).code, saved);
    assert.equal(editorDraft(sample, mode, lang, () => null).code, starterCode(sample, mode, lang));
  }
}
for (const lang of ['javascript', 'typescript']) {
  const read = () => editorDraft(sample, 'acm', lang, store.getDraft);
  assert.equal(read().target, NODE_DRAFT);
  const legacy = 'console.log(input)';
  store.saveDraft(1, 'acm', lang, legacy);
  const backup = store.exportAll();
  assert.deepEqual(read(), { target: 'acm', code: legacy });
  store.saveDraft(1, NODE_DRAFT, lang, '');
  assert.deepEqual(read(), { target: NODE_DRAFT, code: '' });
  const updated = store.exportAll();
  store.importAll(backup, { mode: 'replace' });
  assert.deepEqual(read(), { target: 'acm', code: legacy });
  store.importAll(updated, { mode: 'replace' });
  assert.equal(read().target, NODE_DRAFT);
  assert.equal(store.getDraft(1, 'acm', lang), legacy);
}
store.importAll(old, { mode: 'replace' });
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

const legacy = {
  addedAt: 42,
  fails: 2,
  lastMode: 'acm',
  reason: '边界遗漏',
  note: '先处理空输入\n再移动指针',
};
const merged = legacy.reason + '\n\n' + legacy.note;
store.importAll({ app: 'hot100', version: 1, data: { hot100_mistakes_v1: JSON.stringify({ 1: legacy }) } });
assert.equal(store.getProblemSummary(1), merged);
const previous = store.exportAll();
const original = previous.data.learning.problems[1];
delete original.summary;
original.mistake = legacy;
original.review = { stage: 1, dueAt: 100, lastReviewedAt: 50 };
store.importAll(previous, { mode: 'replace' });
assert.equal(store.getProblemSummary(1), merged);
store.recordLearningAttempt(1, 'acm', 'fail', { lang: 'cpp' });
assert.equal(store.getLearningState().problems[1].review.stage, 1);
store.removeMistake(1);
assert.ok(!store.isMistake(1));
assert.equal(store.getProblemSummary(1), merged);
store.addMistake(1);
applyAction('updateMistakeDetails', [1, { note: '旧设备编辑' }]);
assert.equal(store.getProblemSummary(1), '旧设备编辑');
original.summary = '';
store.importAll(previous);
assert.equal(store.getProblemSummary(1), '');
assert.throws(() => applyAction('saveProblemSummary', [1, {}]));
assert.throws(() => applyAction('saveProblemSummary', [0, 'test']));
store.importAll(current, { mode: 'replace' });

// LC 200 的签名用到两次 vector。GCC 在不同平台使用直引号或弯引号。
const cppError = 'solution:4:16: error: ‘vector’ was not declared in this scope';
const suggestions = cppDiagnostics([
  cppError,
  'solution:4:16: note: suggested alternatives:',
  '                 from solution:1:',
  '/usr/include/c++/bits/stl_vector.h:423:9: note:   ‘std::vector’',
  '/usr/include/c++/vector:87:13: note:   ‘std::pmr::vector’',
  "bits/stl_vector.h:460:11: note:   'std::vector'",
  "bits/stringfwd.h:77:33: note:   'std::string' {aka 'std::basic_string<char>'}",
]);
assert.equal(suggestions.length, 2);
assert.match(suggestions[0], /std::vector、std::string.+using namespace std;/);
assert.equal(suggestions[1], cppError);
const headerNote = "solution:3:1: note: 'std::function' is defined in header '<functional>'";
assert.match(cppDiagnostics([headerNote])[0], /std::function.+#include <functional>/);
const typo = "solution:8:9: error: 'island' was not declared in this scope";
assert.deepEqual(cppDiagnostics([typo]), [typo]);

// 末行可以不换行，但不能合并行或多印空行。
assert.ok(compareAcmOutput('4\n', '4'));
assert.ok(compareAcmOutput('4', '4 \t\r\n'));
assert.ok(compareAcmOutput('1\n2\n', '1\r\n2'));
assert.ok(compareAcmOutput('1.00\n', '1.001', 0.01));
assert.ok(!compareAcmOutput('4\n', '4\n\n'));
assert.ok(!compareAcmOutput('1\n2\n', '1 2'));
assert.ok(!compareAcmOutput('1\n2\n', '1\n\n2'));
assert.ok(!compareAcmOutput('4\n', '5'));
assert.ok(!compareAcmOutput('4\n', ''));

// 中位数可以写成整数或等值小数。错误结果、额外的行仍须被拒绝。
assert.ok(!compareAcmOutput('2.0', '2'));
for (const id of [4, 295]) {
  const { numericTolerance, acmTests } = await loadProblem(id);
  const expected = acmTests[0].output;
  const alternate = id === 4 ? '2' : 'null\nnull\nnull\n1.5\nnull\n2.0';
  assert.ok(compareAcmOutput(expected, alternate, numericTolerance));
  assert.ok(!compareAcmOutput(expected, alternate + '1', numericTolerance));
  assert.ok(!compareAcmOutput(expected, alternate + '\n\n', numericTolerance));
}

const scripts = [TS_NODE];
const acmHeaders = {
  c: '#include <stdio.h>',
  cpp: '#include <iostream>\nusing namespace std;',
  java: 'import java.io.*;\nimport java.util.*;',
  go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n)',
  python: 'import sys',
  javascript: "const fs = require('node:fs');",
  typescript: "const fs = require('node:fs');",
  rust: 'use std::io::{self, Read};',
  swift: 'import Foundation',
};
const articles = new Set();
let hasOfficialSolution = false;
for (const id of rankedProblemIds) {
  const p = await loadProblem(id);
  const example = problemSample(p, 'acm');
  assert.ok(
    p.description.includes('ACM 输入示例：\n```\n' + example.input + '```'),
    '题面与自测样例不一致 #' + id,
  );
  assert.equal(problemSample(p, 'core'), p.tests[0]);
  for (const test of p.tests) {
    assert.deepEqual(JSON.parse(caseInput(p, 'core', test)), p.design ? [test.ops, test.params] : test.args);
  }
  for (const test of p.acmTests) {
    assert.equal(caseInput(p, 'acm', test), test.input);
    const alternate = test.output.endsWith('\n') ? test.output.slice(0, -1) : test.output + '\n';
    assert.ok(
      compareAcmOutput(test.output, alternate, p.numericTolerance ?? null),
      'ACM 末尾换行影响判题 #' + id,
    );
  }
  const { guide, references: ranking, pySolutions } = await loadEditorial(id);
  const solutionsUpdated = ranking.updated;
  assert.match(solutionsUpdated, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(
    pySolutions.approaches.length >= 2 &&
      pySolutions.approaches.every(a => a.code && a.name && a.time && a.space),
  );
  assert.ok(guide?.question && guide.reason && guide.example && guide.pitfall, '讲解缺失 #' + id);
  const html = await loadSolutionGuide(p);
  assert.equal(ranking.slug, p.slug);
  assert.equal(ranking.articles.length, 3);
  assert.equal(html.match(/target="_blank" rel="noopener noreferrer"/g)?.length, 3);
  assert.ok(html.includes(solutionsUpdated) && html.includes('力扣高赞题解 TOP 3'));
  let last = -1;
  let votes = Infinity;
  for (const a of ranking.articles) {
    assert.ok(Number.isSafeInteger(a.id) && a.id > 0 && !articles.has(a.id));
    articles.add(a.id);
    if (a.author === '力扣官方题解') hasOfficialSolution = true;
    assert.match(a.slug, /^[a-z0-9_-]+$/i);
    assert.ok(Number.isSafeInteger(a.votes) && a.votes >= 0 && a.votes <= votes);
    votes = a.votes;
    const pos = html.indexOf(`https://leetcode.cn/problems/${p.slug}/solutions/${a.id}/${a.slug}/`);
    assert.ok(pos > last && pos < html.indexOf('class="sol-card solution-guide"'));
    assert.ok(
      html.includes(escapeHtml(a.title)) &&
        html.includes(escapeHtml(a.author)) &&
        html.includes(a.votes + ' 赞'),
    );
    last = pos;
  }
  applyAction('saveProblemSummary', [id, '初稿']);
  applyAction('saveProblemSummary', [id, `#${id}\n</textarea> & "题目"`]);
  assert.ok(!html.includes('`') && !html.includes('undefined'), '讲解格式异常 #' + id);
  for (const lang of Object.keys(LANG_LABEL)) {
    const core = starterCode(p, 'core', lang);
    const acm = starterCode(p, 'acm', lang);
    assert.ok(core?.trim() && acm?.trim() && core !== acm, `${lang} #${id} 缺少独立的双模式模板`);
    const entry = acm.split('\n').slice(2).join('\n');
    assert.ok(entry.startsWith(acmHeaders[lang] + '\n'), lang + ' ACM 依赖 #' + id);
    if (lang === 'swift') {
      assert.ok(core.startsWith('import Foundation\n'));
    } else if (lang === 'rust' && core.includes('Rc<RefCell<')) {
      assert.ok(core.startsWith('use std::cell::RefCell;\nuse std::rc::Rc;\n'));
    } else {
      assert.doesNotMatch(
        core,
        /^\s*(?:#\s*include|using\s+namespace|import\b|from\s+\w+\s+import|use\s+std|.*\brequire\s*\()/m,
        `${lang} #${id}`,
      );
    }
    assert.ok(
      p.templates.acm.inputFormat &&
        acm.startsWith((lang === 'python' ? '#' : '//') + ' 输入格式：' + p.templates.acm.inputFormat),
    );
    assert.doesNotMatch(
      entry,
      /\b(?:input|stdin|cin|cout|Scanner|readLine|scanf|print|console|tokens|BufferedReader|readFileSync|Fscan)\b/,
    );
    if (['python', 'javascript', 'typescript', 'swift'].includes(lang))
      assert.equal(entry.trim(), acmHeaders[lang]);
    if (NATIVE_LANGS.has(lang) && lang !== 'cpp') {
      const { source, inputs } = await nativeJob(lang, p, core);
      assert.ok(
        !source.includes('undefined') && validSubmission({ lang, source, inputs }),
        `${lang} #${id} 判题程序无效`,
      );
    }
  }
  assert.match(starterCode(p, 'acm', 'rust'), /fn main\(/);
  assert.match(starterCode(p, 'acm', 'c'), /int main\(/);
  const core = starterCode(p, 'core', 'typescript');
  const acm = starterCode(p, 'acm', 'typescript');
  assert.ok(core && acm);
  scripts.push(
    `function core${id}() {\n${core}\nreturn ${p.codec ? 'Codec' : p.className || p.functionName};\n}`,
    `function acm${id}() {\n${acm}\n}`,
  );
}
assert.equal(articles.size, rankedProblemIds.size * 3);
assert.ok(hasOfficialSolution);
assert.deepEqual(store.getMistakes(), {});
assert.deepEqual(store.getProgress(), {});
assert.ok(store.setAssistState(1, { assisted: true, revealed: true, hintLevel: 1 }).ok);
store.saveProblemSummary(1, store.getProblemSummary(1));
assert.equal(store.getAssistState(1).assisted, true);
const withSummaries = store.exportAll();
store.saveProblemSummary(1, '');
assert.equal(store.getProblemSummary(1), '');
store.importAll(withSummaries, { mode: 'replace' });
for (const id of rankedProblemIds) {
  assert.equal(store.getProblemSummary(id), `#${id}\n</textarea> & "题目"`);
}
store.recordLearningAttempt(1, 'core', 'fail', { lang: 'java' });
store.recordProblemReview(1, true);
store.recordLearningAttempt(1, 'acm', 'pass', { lang: 'rust' });
store.removeMistake(1);
assert.equal(store.getProblemSummary(1), withSummaries.data.learning.problems[1].summary);
store.recordLearningAttempt(49, 'core', 'fail');
store.recordLearningAttempt(49, 'acm', 'pass');
for (let i = 0; i < 55; i++) store.recordSampleRun(49, 'core');
store.recordProblemReview(49, true);
const record = store.getLearningState().problems[49];
assert.equal(record.history.length, 58, '确认复习不应截断判题历史');
assert.deepEqual(
  submissionHistory(record).map(h => h.outcome),
  ['fail', 'pass'],
);
assert.equal(submissionCount(record), 2);
assert.equal(submissionCount({ ...record, history: [] }), 2, '旧备份或明细超限时沿用累计尝试次数');
assert.ok(record.history.length <= MAX_HISTORY);

// 正式提交与草稿、样例、自测和复习相互独立。代码应与提交那一刻完全相同。
const testRows = new Map();
store.bindRecordStorage({
  getItem: key => testRows.get(key) ?? null,
  setItem: (key, value) => testRows.set(key, value),
  removeItem: key => testRows.delete(key),
  entries: () => testRows.entries(),
});
const snapshot = { code: '// 原样保存 </code>\n\n', nodeStdio: true };
const wrong = {
  status: 'fail',
  totalTimeMs: 0,
  cases: [{ pass: true }, { pass: false, input: '[1]', expected: '1', got: '0' }],
};
assert.equal(captureSubmission(snapshot, { status: 'unavailable' }), undefined);
const exercise = captureSubmission(snapshot, wrong);
assert.equal(exercise.status, 'wrongAnswer');
assert.equal(exercise.passed, 1);
assert.equal(exercise.timeMs, 0);
assert.equal(exercise.actual, '0');
const exam = captureSubmission({ ...snapshot, exam: true }, wrong);
assert.ok(!('input' in exam || 'expected' in exam || 'actual' in exam));
const runtime = captureSubmission(snapshot, {
  status: 'fail',
  cases: [{ error: 'ValueError', errorLine: 4 }],
});
assert.equal(runtime.status, 'runtimeError');
assert.equal(runtime.errorLine, 4);
assert.equal(captureSubmission(snapshot, { status: 'timeout' }).status, 'timeout');
assert.equal(captureSubmission(snapshot, { status: 'compileError', error: 'syntax' }).error, 'syntax');
const firstId = exercise.id;
for (const lang of Object.keys(LANG_LABEL)) {
  for (const mode of ['core', 'acm']) {
    const submission = captureSubmission({ ...snapshot, nodeStdio: false }, wrong);
    assert.ok(store.recordLearningAttempt(103, mode, 'fail', { lang, submission }).ok);
    const last = store.getLearningState().problems[103].history.at(-1).submission;
    assert.equal(last.id, submission.id);
    assert.equal(!!last.legacyInput, mode === 'acm' && ['javascript', 'typescript'].includes(lang));
    assert.ok(!Object.hasOwn(last, 'code'));
    assert.equal(getSubmission(103, last.id).code, snapshot.code);
  }
}
assert.ok(store.recordLearningAttempt(1, 'core', 'fail', { lang: 'python', submission: exercise }).ok);
assert.ok(store.saveDraft(1, 'core', 'python', 'new draft').ok);
assert.equal(getSubmission(1, firstId).code, snapshot.code);
assert.throws(() => store.recordLearningAttempt(1, 'core', 'fail', { lang: 'python', submission: exercise }));
assert.equal(store.getProgress()[1].core.attempts, 1);
const archive = store.exportAll();
const indexOnly = store.exportAll({ includeCode: false });
assert.equal(indexOnly.data.submissions, undefined);
const later = captureSubmission(
  { ...snapshot, code: 'print(1)' },
  { status: 'pass', cases: [{ pass: true }] },
);
store.recordLearningAttempt(1, 'acm', 'pass', { lang: 'python', submission: later });
store.importAll(archive, { mode: 'merge' });
store.importAll(archive, { mode: 'merge' });
assert.equal(submissionHistory(store.getLearningState().problems[1]).length, 2);
assert.equal(getSubmission(1, later.id).code, 'print(1)');
assert.equal(store.getProgress()[1].acm.solved, true);
store.importAll({ app: 'hot100', version: 1, data: { hot100_progress_v1: '{}' } });
assert.equal(submissionCount(store.getLearningState().problems[1]), 2);
assert.equal(getSubmission(1, later.id).code, 'print(1)');
store.importAll(indexOnly, { mode: 'replace' });
assert.equal(getSubmission(1, later.id), null);
assert.equal(getSubmission(1, firstId), null);
store.importAll(archive, { mode: 'replace' });
assert.equal(getSubmission(1, firstId).actual, '0');
assert.equal(store.getDraft(1, 'core', 'python'), 'new draft');
const invalidBackup = structuredClone(archive);
invalidBackup.data.submissions.hot100_learning_v2 = { code: 'bad' };
assert.throws(() => store.importAll(invalidBackup));
for (let n = 0; n < MAX_HISTORY + 3; n++) store.recordSampleRun(1, 'acm');
assert.equal(submissionHistory(store.getLearningState().problems[1]).length, 1);
assert.ok(getSubmission(1, firstId));
for (let n = 0; n < MAX_HISTORY; n++) {
  const submission = captureSubmission(snapshot, wrong);
  store.recordLearningAttempt(1, 'core', 'fail', { lang: 'python', submission });
}
const retained = store.getLearningState().problems[1];
assert.equal(submissionHistory(retained).length, MAX_HISTORY);
assert.equal(submissionCount(retained), MAX_HISTORY + 1);
assert.ok(!testRows.has(submissionKey(1, firstId)), '应同时清除淘汰的代码');
store.resetLearningState();
assert.ok(![...testRows.keys()].some(key => key.startsWith('hot100_submission_v1:')));

// 一次类型检查覆盖全部模板，每题的核心代码单独隔离。
const options = {
  target: ts.ScriptTarget.ES2022,
  lib: ['lib.es2022.d.ts'],
  noEmit: true,
  noResolve: true,
  skipLibCheck: true,
};
const host = ts.createCompilerHost(options);
const readSource = host.getSourceFile.bind(host);
host.getSourceFile = (file, ...args) =>
  file === 'templates.ts'
    ? ts.createSourceFile(file, scripts.join('\n'), options.target)
    : readSource(file, ...args);
const diagnostics = ts.getPreEmitDiagnostics(ts.createProgram(['templates.ts'], options, host));
assert.equal(diagnostics.length, 0, ts.formatDiagnostics(diagnostics, host));
console.log(
  `通过 ${rankedProblemIds.size} 题的总结与讲解、${articles.size} 条高赞链接、${Object.keys(LANG_LABEL).length} 种语言的双模式模板、${Object.keys(rankings).length - 1} 家公司的题单和新旧备份兼容性检查`,
);
