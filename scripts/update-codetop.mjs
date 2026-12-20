// 只保留公开频度与内置题库的交集。完成所有分页后才替换站内快照。
import { writeFile, rename, rm } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { problems } from '../problems/index.js';
import { rankedProblemIds } from '../problems/collections/index.js';

const slugs = new Map(problems.filter(p => rankedProblemIds.has(p.id)).map(p => [p.id, p.slug]));
if (slugs.size !== rankedProblemIds.size) throw new Error('请先更新题库索引');
const snapshot = new URL('../problems/rankings/codetop.js', import.meta.url);
const temporary = new URL(snapshot.href + '.' + process.pid + '.tmp');
const site = 'https://codetop.cc';

async function getJson(url) {
  let waitMs = 1800;
  for (let retry = 0; ; retry++) {
    await delay(waitMs);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(18000) });
      if (response.status === 429 && retry < 4) {
        const seconds = Number(response.headers.get('retry-after'));
        waitMs = Math.max(seconds || 0, 60 * (retry + 1)) * 1000;
        console.warn('CodeTop 限流，等待 ' + waitMs / 1000 + ' 秒再继续');
        continue;
      }
      if (!response.ok) throw new Error('CodeTop HTTP ' + response.status);
      return await response.json();
    } catch (error) {
      if (retry >= 2) throw error;
      waitMs *= 2;
    }
  }
}

async function collect(companyId) {
  const url = new URL('/api/questions/', site);
  url.searchParams.set('ordering', '-frequency');
  if (companyId) url.searchParams.set('company', companyId);
  const frequencies = {};
  let total;
  let read = 0;
  for (let page = 1; ; page++) {
    url.searchParams.set('page', page);
    const { count, list } = await getJson(url);
    total ??= count;
    if (
      !Number.isSafeInteger(count) ||
      count < 1 ||
      count !== total ||
      !Array.isArray(list) ||
      !list.length
    ) {
      throw new Error('CodeTop 分页数据缺失或已变化，请稍后重试 ' + url);
    }
    for (const { leetcode, value } of list) {
      // 补充题 4 为手撕快排；归并排序等其他练习也指向 912，不能合并它们的频次。
      const id = leetcode.frontend_question_id === '补充题4' ? 912 : Number(leetcode.frontend_question_id);
      if (id === 912 && leetcode.frontend_question_id !== '补充题4') continue;
      if (!slugs.has(id) || slugs.get(id) !== leetcode.slug_title) continue;
      if (!Number.isSafeInteger(value) || value < 1 || Object.hasOwn(frequencies, id)) {
        throw new Error('频度异常或题号重复 #' + id + ' ' + url);
      }
      frequencies[id] = value;
    }
    read += list.length;
    if (read > count) throw new Error('分页计数异常 ' + url);
    if (read === count || Object.keys(frequencies).length === slugs.size) break;
  }
  if (!Object.keys(frequencies).length) throw new Error('CodeTop 未匹配到任何题目 ' + url);
  return frequencies;
}

const companies = await getJson(site + '/api/companies/');
if (!Array.isArray(companies) || !companies.length) throw new Error('CodeTop 公司列表为空');
const groups = [{ id: 0, name: '全部公司' }, ...companies];
const rankings = {};
for (const { id, name } of groups) {
  if (
    !Number.isSafeInteger(id) ||
    id < 0 ||
    typeof name !== 'string' ||
    !name.trim() ||
    Object.hasOwn(rankings, id)
  ) {
    throw new Error('CodeTop 公司数据异常');
  }
  const frequency = await collect(id);
  if (!id && Object.keys(frequency).length !== slugs.size) {
    throw new Error('CodeTop 总榜与内置题库未完整匹配，保留原快照');
  }
  rankings[id] = { name, frequency };
  console.log(name, Object.keys(frequency).length + '/' + slugs.size);
}
const updated = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date());
const source = [
  '// 来自 https://codetop.cc/home/ ，由 node tools/update-codetop.mjs 生成。',
  '// 外层为公司 ID（0 为总榜），frequency 按力扣题号记录频度。',
  'export const updated = ' + JSON.stringify(updated) + ';',
  'export const rankings = ' + JSON.stringify(rankings, null, 2) + ';',
  '',
].join('\n');
try {
  await writeFile(temporary, source, { flag: 'wx' });
  await rename(temporary, snapshot);
} finally {
  await rm(temporary, { force: true });
}
