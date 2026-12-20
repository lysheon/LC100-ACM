// 多解法 Python 题解按分片懒加载，单次加载后内存缓存
import { codeTopExtraIds } from '../collections/index.js';

const PART_RANGES = [
  { ids: codeTopExtraIds, load: () => import('./codetop.js') },
  {
    ids: [1, 2, 3, 4, 5, 11, 15, 17, 19, 20, 21, 22, 23, 24, 25, 31, 32, 33, 34, 35],
    load: () => import('./part1.js'),
  },
  {
    ids: [39, 41, 42, 45, 46, 48, 49, 51, 53, 54, 55, 56, 62, 64, 70, 72, 73, 74, 75, 76],
    load: () => import('./part2.js'),
  },
  {
    ids: [78, 79, 84, 94, 98, 101, 102, 104, 105, 108, 114, 118, 121, 124, 128, 131, 136, 138, 139, 141],
    load: () => import('./part3.js'),
  },
  {
    ids: [142, 146, 148, 152, 153, 155, 160, 169, 189, 198, 199, 200, 206, 207, 208, 215, 226, 230, 234, 236],
    load: () => import('./part4.js'),
  },
  {
    ids: [238, 239, 240, 279, 283, 287, 295, 300, 322, 347, 394, 416, 437, 438, 543, 560, 739, 763, 994, 1143],
    load: () => import('./part5.js'),
  },
];

const idToPart = new Map();
const partCache = new Map();

PART_RANGES.forEach((part, idx) => {
  for (const id of part.ids) {
    idToPart.set(id, idx);
  }
});

/**
 * 按题号懒加载多解法 Python 题解
 * @param {number|string} id
 * @returns {Promise<{ requirement?: string, approaches: Array<{ name: string, time: string, space: string, optimal?: boolean, meetsRequirement?: boolean, summary: string, code: string }> } | null>}
 */
export async function loadPySolutions(id) {
  const numericId = Number(id);
  const partIdx = idToPart.get(numericId);
  if (partIdx === undefined) return null;
  if (!partCache.has(partIdx)) {
    const mod = await PART_RANGES[partIdx].load();
    partCache.set(partIdx, mod.default || {});
  }
  return partCache.get(partIdx)[numericId] || null;
}
