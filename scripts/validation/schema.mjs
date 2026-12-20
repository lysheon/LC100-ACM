import { starterCode } from '../../judge/engine/templates.js';
import { officialProblemIds } from '../../problems/collections/index.js';

const PROBLEM_BASELINE = 100;
const CORE_CASE_BASELINE = 960;
const ACM_CASE_BASELINE = 960;
const ARG_KINDS = new Set([
  'plain',
  'list',
  'cycleList',
  'tree',
  'treeNode',
  'skip',
  'listArray',
  'intersectLists',
  'randomList',
]);
const COMPARES = new Set(['exact', 'sortedArray', 'multiset', 'nestedMultiset', 'anyOf', 'balancedBst']);
const RESULT_KINDS = new Set([
  'plain',
  'list',
  'tree',
  'randomList',
  'nodeVal',
  'nodeIndex',
  'inputTree',
  'inputList',
  'inputArray',
]);
const CONTRACT_KEYS = new Set(['preserveRandomListArg', 'deepCopyRandomListArg', 'returnNodeFromTreeArg']);
const IDENTIFIER = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;
const NON_EMPTY_STRING_FIELDS = ['title', 'slug', 'description', 'idea', 'explanation'];

export function checkSchema(p, fail) {
  const required = [
    'id',
    ...NON_EMPTY_STRING_FIELDS,
    'difficulty',
    'tags',
    'hints',
    'compare',
    'tests',
    'acmTests',
    'templates',
    'solutions',
  ];
  for (const key of required) {
    if (p[key] === undefined || p[key] === null) fail(p, `缺少字段 ${key}`);
  }
  if (!Number.isSafeInteger(p.id) || p.id <= 0) fail(p, `id 非法: ${p.id}`);
  for (const key of NON_EMPTY_STRING_FIELDS) {
    if (typeof p[key] !== 'string' || !p[key].trim()) fail(p, `${key} 必须是非空字符串`);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug || '')) fail(p, `slug 非法: ${p.slug}`);
  if (!['easy', 'medium', 'hard'].includes(p.difficulty)) fail(p, `difficulty 非法: ${p.difficulty}`);
  if (!Array.isArray(p.tags) || !p.tags.length || p.tags.some(tag => typeof tag !== 'string' || !tag.trim()))
    fail(p, 'tags 必须是非空字符串数组');
  if (new Set(p.tags || []).size !== (p.tags || []).length) fail(p, 'tags 含重复项');
  if (!Array.isArray(p.hints) || p.hints.length !== 4) fail(p, 'hints 必须恰好包含四层提示');
  else
    p.hints.forEach((hint, index) => {
      if (typeof hint !== 'string' || hint.trim().length < 8 || !/[\u3400-\u9fff]/.test(hint))
        fail(p, `hints[${index}] 必须是针对性的中文提示`);
    });
  if (!COMPARES.has(p.compare)) fail(p, `compare 非法: ${p.compare}`);
  if (p.resultKind !== undefined && !RESULT_KINDS.has(p.resultKind))
    fail(p, `resultKind 非法: ${p.resultKind}`);
  if (p.numericTolerance !== undefined && (!Number.isFinite(p.numericTolerance) || p.numericTolerance < 0))
    fail(p, 'numericTolerance 必须是非负有限数');
  if (!p.templates?.acm?.inputFormat) fail(p, '缺少 ACM 输入格式');
  if (!Array.isArray(p.tests) || !p.tests.length) fail(p, 'tests 为空');
  if (!Array.isArray(p.acmTests) || !p.acmTests.length) fail(p, 'acmTests 为空');
  (p.acmTests || []).forEach((test, index) => {
    if (typeof test.input !== 'string' || typeof test.output !== 'string')
      fail(p, `ACM 用例 ${index + 1} 的 input/output 必须是字符串`);
  });
  for (const mode of ['core', 'acm']) {
    for (const lang of ['javascript', 'python', 'cpp']) {
      if (!starterCode(p, mode, lang)?.trim()) fail(p, `缺少模板 templates.${mode}.${lang}`);
      if (typeof p.solutions?.[mode]?.[lang] !== 'string' || !p.solutions[mode][lang].trim())
        fail(p, `缺少答案 solutions.${mode}.${lang}`);
    }
  }

  if (p.design) {
    if (!IDENTIFIER.test(p.className || '')) fail(p, `className 非法: ${p.className}`);
    if (p.functionName !== undefined) fail(p, '设计题不应配置 functionName');
    if (p.argSpec !== undefined || p.resultKind !== undefined || p.judgeContract !== undefined)
      fail(p, '设计题不应配置 argSpec/resultKind/judgeContract');
    (p.tests || []).forEach((test, index) => {
      const validLengths =
        Array.isArray(test.ops) &&
        Array.isArray(test.params) &&
        Array.isArray(test.expected) &&
        test.ops.length > 0 &&
        test.ops.length === test.params.length &&
        test.ops.length === test.expected.length;
      if (!validLengths) return fail(p, `设计类用例 ${index + 1} 的 ops/params/expected 非法`);
      if (test.ops[0] !== p.className || test.expected[0] !== null)
        fail(p, `设计类用例 ${index + 1} 必须先构造 ${p.className} 并期望 null`);
      if (test.ops.slice(1).includes(p.className)) fail(p, `设计类用例 ${index + 1} 只能构造一次`);
      test.ops.forEach((operation, opIndex) => {
        if (!IDENTIFIER.test(operation) || !Array.isArray(test.params[opIndex]))
          fail(p, `设计类用例 ${index + 1} 的操作 ${opIndex + 1} 非法`);
      });
    });
  } else {
    if (!IDENTIFIER.test(p.functionName || '')) fail(p, `functionName 非法: ${p.functionName}`);
    (p.tests || []).forEach((test, index) => {
      if (!Array.isArray(test.args) || !Object.hasOwn(test, 'expected'))
        fail(p, `用例 ${index + 1} 缺少 args/expected`);
      if (p.argSpec && test.args?.length !== p.argSpec.length)
        fail(p, `用例 ${index + 1} 参数数量与 argSpec 不一致`);
    });
  }

  if (p.argSpec !== undefined && !Array.isArray(p.argSpec)) fail(p, 'argSpec 必须是数组');
  (p.argSpec || []).forEach((entry, index) => {
    if (!entry || typeof entry !== 'object' || !ARG_KINDS.has(entry.kind))
      return fail(p, `argSpec[${index}].kind 非法: ${entry?.kind}`);
    if (
      entry.kind === 'cycleList' &&
      (!Number.isInteger(entry.posArg) || entry.posArg < 0 || entry.posArg >= p.argSpec.length)
    )
      fail(p, `argSpec[${index}].posArg 非法`);
    if (
      entry.kind === 'treeNode' &&
      (!Number.isInteger(entry.treeArg) || p.argSpec[entry.treeArg]?.kind !== 'tree')
    )
      fail(p, `argSpec[${index}].treeArg 必须指向 tree 参数`);
    if (
      entry.kind === 'intersectLists' &&
      (p.argSpec[index + 1]?.kind !== 'skip' || p.argSpec[index + 2]?.kind !== 'skip')
    )
      fail(p, `argSpec[${index}] 后必须跟两个 skip`);
  });
  if (p.resultKind === 'nodeIndex' && p.argSpec?.[0]?.kind !== 'cycleList')
    fail(p, 'nodeIndex 要求首参数为 cycleList');
  if (p.resultKind === 'inputTree' && p.argSpec?.[0]?.kind !== 'tree') fail(p, 'inputTree 要求首参数为 tree');
  if (p.resultKind === 'randomList' && !p.argSpec?.some(entry => entry.kind === 'randomList'))
    fail(p, 'randomList 结果要求 randomList 参数');

  if (
    p.judgeContract !== undefined &&
    (!p.judgeContract || typeof p.judgeContract !== 'object' || Array.isArray(p.judgeContract))
  )
    fail(p, 'judgeContract 必须是对象');
  for (const [key, argIndex] of Object.entries(p.judgeContract || {})) {
    if (!CONTRACT_KEYS.has(key)) fail(p, `judgeContract 字段非法: ${key}`);
    if (!Number.isInteger(argIndex) || argIndex < 0) fail(p, `judgeContract.${key} 必须是非负参数下标`);
    const expectedKind = key === 'returnNodeFromTreeArg' ? 'tree' : 'randomList';
    if (p.argSpec?.[argIndex]?.kind !== expectedKind)
      fail(p, `judgeContract.${key} 必须指向 ${expectedKind} 参数`);
  }
}
function assertUnique(items, key, label, globalFail) {
  const seen = new Map();
  for (const item of items) {
    const value = item.problem[key];
    if (seen.has(value))
      globalFail(`${label}重复: ${JSON.stringify(value)}（${seen.get(value)} / ${item.file}）`);
    else seen.set(value, item.file);
  }
}

export function checkProblemManifest(entries, manifest, allTags) {
  const errors = [];
  const globalFail = message => errors.push(message);
  const official = entries.filter(({ problem }) => officialProblemIds.has(problem.id));
  if (officialProblemIds.size !== PROBLEM_BASELINE || official.length !== PROBLEM_BASELINE)
    globalFail('官方 Hot 100 题目不完整');
  assertUnique(entries, 'id', '题号', globalFail);
  assertUnique(entries, 'slug', 'slug', globalFail);
  assertUnique(entries, 'title', '标题', globalFail);

  const byId = new Map(entries.map(entry => [entry.problem.id, entry]));
  for (const metadata of manifest) {
    const entry = byId.get(metadata.id);
    if (!entry) {
      globalFail(`manifest 存在孤儿题目 ID ${metadata.id}`);
      continue;
    }
    const expected = Object.fromEntries(
      ['id', 'title', 'slug', 'difficulty', 'tags'].map(key => [key, entry.problem[key]]),
    );
    if (JSON.stringify(metadata) !== JSON.stringify(expected))
      globalFail(`manifest 元数据与题目文件不一致: ID ${metadata.id}`);
    byId.delete(metadata.id);
  }
  for (const entry of byId.values()) globalFail(`题目文件未登记到 manifest: ${entry.file}`);
  const sortedIds = manifest.map(({ id }) => id);
  if (sortedIds.some((id, index) => index > 0 && sortedIds[index - 1] >= id))
    globalFail('题目 manifest 未按 ID 严格递增排序');
  const expectedTags = [...new Set(entries.flatMap(({ problem }) => problem.tags))].sort();
  if (JSON.stringify(allTags) !== JSON.stringify(expectedTags))
    globalFail('allTags 与完整题目标签集合不一致');

  const coreCases = official.reduce((sum, { problem }) => sum + problem.tests.length, 0);
  const acmCases = official.reduce((sum, { problem }) => sum + problem.acmTests.length, 0);
  if (coreCases < CORE_CASE_BASELINE)
    globalFail(`core 用例低于基线 ${CORE_CASE_BASELINE}，实际 ${coreCases}`);
  if (acmCases < ACM_CASE_BASELINE) globalFail(`ACM 用例低于基线 ${ACM_CASE_BASELINE}，实际 ${acmCases}`);

  if (errors.length) throw new Error(errors.join('\n'));
}
