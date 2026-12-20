import { STUDY_PLAN_SECTIONS } from '../../../../problems/collections/index.js';

export const chapterByProblemId = new Map(
  STUDY_PLAN_SECTIONS.flatMap(s => s.problemIds.map(id => [id, s.title])),
);

function compact(text) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
}

// 每次搜索只解析一次输入，无需访问链接指向的站点。
export function problemMatcher(query) {
  const raw = query.normalize('NFKC').trim().toLowerCase();
  if (!raw) return () => true;
  const link = raw.match(/^(?:https?:\/\/)?(?:www\.)?leetcode\.(?:cn|com)\/problems\/([\w-]+)(?:[/?#]|$)/);
  if (link) return p => p.slug === link[1];
  const number = raw.match(/^(?:#|lc\s*)?\s*(\d+)\.?$/);
  if (number) return p => p.id === Number(number[1]);
  const key = compact(raw);
  if (!key) return () => false;
  return p =>
    compact(p.title).includes(key) ||
    compact(p.slug).includes(key) ||
    compact(p.id + '.' + p.title) === key ||
    compact(chapterByProblemId.get(p.id) || '').includes(key) ||
    p.tags.some(tag => compact(tag).includes(key));
}
