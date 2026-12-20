// 题库、目录和上一题/下一题共用分组与排序规则。
import { STUDY_PLAN_SECTIONS, codeTopExtraIds } from '../../../../problems/collections/index.js';
import { rankings } from '../../../../problems/rankings/codetop.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };
const DIFF_ORDER = ['easy', 'medium', 'hard'];
const DIFF_RANK = { easy: 0, medium: 1, hard: 2 };

const CATEGORY_PRIORITY = [
  '单调栈',
  '单调队列',
  '滑动窗口',
  '链表',
  '堆（优先队列）',
  '双指针',
  '前缀和',
  '贪心',
  '回溯',
  '动态规划',
  '字典树',
  '设计',
  '二分查找',
  '记忆化搜索',
  '拓扑排序',
  '位运算',
  '二叉搜索树',
  '二叉树',
  '树',
  '图',
  '深度优先搜索',
  '广度优先搜索',
  '哈希表',
  '双向链表',
  '栈',
  '队列',
  '数据流',
  '矩阵',
  '数学',
  '字符串',
  '模拟',
  '排序',
  '计数',
  '分治',
  '归并排序',
  '快速选择',
  '桶排序',
  '组合数学',
  '并查集',
  '递归',
  '数组',
];
const CATEGORY_RANK = new Map(CATEGORY_PRIORITY.map((t, i) => [t, i]));

const TOPIC_ORDER = [
  '数学',
  '模拟',
  '数组',
  '哈希表',
  '前缀和',
  '计数',
  '字符串',
  '双指针',
  '滑动窗口',
  '链表',
  '双向链表',
  '递归',
  '栈',
  '队列',
  '单调栈',
  '单调队列',
  '树',
  '二叉树',
  '二叉搜索树',
  '深度优先搜索',
  '广度优先搜索',
  '图',
  '并查集',
  '拓扑排序',
  '矩阵',
  '二分查找',
  '回溯',
  '动态规划',
  '记忆化搜索',
  '堆（优先队列）',
  '贪心',
  '排序',
  '设计',
  '位运算',
  '字典树',
  '分治',
  '归并排序',
  '快速选择',
  '桶排序',
  '组合数学',
  '数据流',
];
const TOPIC_RANK = new Map(TOPIC_ORDER.map((t, i) => [t, i]));

function primaryCategory(p) {
  let best = p.tags[0] || '其他';
  let bestRank = CATEGORY_RANK.get(best) ?? CATEGORY_PRIORITY.length;
  for (const t of p.tags) {
    const rank = CATEGORY_RANK.get(t) ?? CATEGORY_PRIORITY.length;
    if (rank < bestRank) {
      best = t;
      bestRank = rank;
    }
  }
  return best;
}

export function codeTopRows(list, company) {
  const { frequency } = rankings[Object.hasOwn(rankings, company) ? company : '0'];
  return list
    .filter(p => Object.hasOwn(frequency, p.id))
    .map(p => ({ ...p, frequency: frequency[p.id] }))
    .sort((a, b) => b.frequency - a.frequency || a.id - b.id);
}

export function groupProblems(rows, view, company = '0') {
  if (view !== 'codetop') rows = rows.filter(p => !codeTopExtraIds.has(p.id));
  if (view === 'codetop' || view === 'flat') {
    return [{ key: '', label: '', list: view === 'codetop' ? codeTopRows(rows, company) : rows }];
  }
  if (view === 'tags') {
    const map = new Map();
    for (const p of rows) {
      const label = primaryCategory(p);
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(p);
    }
    const rank = group => TOPIC_RANK.get(group.label) ?? TOPIC_ORDER.length;
    return [...map]
      .map(([label, list]) => ({
        key: 'tag:' + label,
        label,
        list: list.sort((a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty] || a.id - b.id),
      }))
      .sort((a, b) => rank(a) - rank(b));
  }
  if (view === 'diff') {
    return DIFF_ORDER.map(d => ({
      key: 'diff:' + d,
      label: DIFF_LABEL[d],
      list: rows.filter(p => p.difficulty === d),
    })).filter(g => g.list.length);
  }
  const byId = new Map(rows.map(p => [p.id, p]));
  return STUDY_PLAN_SECTIONS.map((section, idx) => ({
    key: 'plan:' + section.id,
    label: section.title,
    idx,
    list: section.problemIds.map(id => byId.get(id)).filter(Boolean),
  })).filter(g => g.list.length);
}

export const LIST_QUEUE_KEY = 'hot100_list_queue';

export function problemNavigation(problems, currentId, view, company, queue, reviewIds) {
  if (reviewIds?.includes(currentId)) {
    const byId = new Map(problems.map(p => [p.id, p]));
    const list = reviewIds.map(id => byId.get(id)).filter(Boolean);
    const i = list.findIndex(p => p.id === currentId);
    return {
      groups: [{ key: '', label: '', list }],
      review: true,
      title: '错题复习 · ' + (i + 1) + ' / ' + list.length,
      prev: list[i - 1],
      next: list[i + 1],
    };
  }
  const ids = Array.isArray(queue) ? queue : queue?.ids;
  const active = Array.isArray(ids) && ids.includes(currentId);
  let rows = problems;
  if (active) {
    const visible = new Set(ids);
    rows = problems.filter(p => visible.has(p.id));
    view = queue.view || view;
    company = queue.company || company;
  }
  if (view === 'codetop' && !Object.hasOwn(rankings[company]?.frequency || {}, currentId)) {
    view = 'plan';
  }
  if (view !== 'codetop' && codeTopExtraIds.has(currentId)) {
    view = 'codetop';
    company = '0';
  }
  const groups = groupProblems(rows, view, company);
  const label = view === 'codetop' ? 'CodeTop · ' + rankings[company].name : 'Hot100';
  const ordered = groups.flatMap(g => g.list);
  const i = ordered.findIndex(p => p.id === currentId);
  return {
    groups,
    title: label + ' · ' + ordered.length + ' 题',
    prev: ordered[i - 1],
    next: ordered[i + 1],
  };
}
