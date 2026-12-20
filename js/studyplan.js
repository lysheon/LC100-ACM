// 力扣官方「LeetCode 热题 100」学习计划（https://leetcode.cn/studyplan/top-100-liked/）
// 共 17 个专题章节、100 道题，严格按官方题单顺序排列。

import { problems } from '../problems/index.js';

const OFFICIAL_SECTIONS = [
  {
    id: 'hash',
    title: '哈希',
    problemIds: [1, 49, 128],
  },
  {
    id: 'two-pointers',
    title: '双指针',
    problemIds: [283, 11, 15, 42],
  },
  {
    id: 'sliding-window',
    title: '滑动窗口',
    problemIds: [3, 438],
  },
  {
    id: 'substring',
    title: '子串',
    problemIds: [560, 239, 76],
  },
  {
    id: 'array',
    title: '普通数组',
    problemIds: [53, 56, 189, 238, 41],
  },
  {
    id: 'matrix',
    title: '矩阵',
    problemIds: [73, 54, 48, 240],
  },
  {
    id: 'linked-list',
    title: '链表',
    problemIds: [160, 206, 234, 141, 142, 21, 2, 19, 24, 25, 138, 148, 23, 146],
  },
  {
    id: 'binary-tree',
    title: '二叉树',
    problemIds: [94, 104, 226, 101, 543, 102, 108, 98, 230, 199, 114, 105, 437, 236, 124],
  },
  {
    id: 'graph',
    title: '图论',
    problemIds: [200, 994, 207, 208],
  },
  {
    id: 'backtracking',
    title: '回溯',
    problemIds: [46, 78, 17, 39, 22, 79, 131, 51],
  },
  {
    id: 'binary-search',
    title: '二分查找',
    problemIds: [35, 74, 34, 33, 153, 4],
  },
  {
    id: 'stack',
    title: '栈',
    problemIds: [20, 155, 394, 739, 84],
  },
  {
    id: 'heap',
    title: '堆',
    problemIds: [215, 347, 295],
  },
  {
    id: 'greedy',
    title: '贪心算法',
    problemIds: [121, 55, 45, 763],
  },
  {
    id: 'dp',
    title: '动态规划',
    problemIds: [70, 118, 198, 279, 322, 139, 300, 152, 416, 32],
  },
  {
    id: 'multi-dp',
    title: '多维动态规划',
    problemIds: [62, 64, 5, 1143, 72],
  },
  {
    id: 'tricks',
    title: '技巧',
    problemIds: [136, 169, 75, 31, 287],
  },
];

export const officialProblemIds = new Set(OFFICIAL_SECTIONS.flatMap(section => section.problemIds));
// CodeTop 扩展题不改变 Hot100 的 17 个章节，也不挤占用户自建题目分组。
export const codeTopExtraIds = new Set([
  912, 88, 92, 103, 143, 415, 82, 93, 165, 704, 69, 232, 43,
  8, 611, 85, 695, 297, 445, 14, 110,
]);
export const rankedProblemIds = new Set([...officialProblemIds, ...codeTopExtraIds]);
const localIds = problems.map(problem => problem.id).filter(id => !rankedProblemIds.has(id));
export const STUDY_PLAN_SECTIONS = localIds.length
  ? [...OFFICIAL_SECTIONS, { id: 'local', title: '本地题目', problemIds: localIds }]
  : OFFICIAL_SECTIONS;

const SHOW_TAGS_KEY = 'hot100_show_tags_v1';

export function getShowTags() {
  try {
    return localStorage.getItem(SHOW_TAGS_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setShowTags(show) {
  try {
    localStorage.setItem(SHOW_TAGS_KEY, show ? 'true' : 'false');
  } catch {
    // ignore
  }
}
