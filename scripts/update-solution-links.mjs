// 发布时更新题解索引。只读取公开文章元数据，不抓取正文，也不在做题时请求力扣。
import { writeFile, readFile, rename, rm } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { join } from 'node:path';
import { catalog, directoryName } from './catalog/read.mjs';
import { problems } from '../problems/index.js';
import { rankedProblemIds } from '../problems/collections/index.js';

const query = `query questionSolutionArticles($slug: String!) {
  question(titleSlug: $slug) { questionFrontendId titleSlug }
  questionSolutionArticles(questionSlug: $slug, first: 3, skip: 0, orderBy: MOST_UPVOTE) {
    edges { node { topic { id } slug title author { profile { realName userSlug } } upvoteCount } }
  }
}`;

async function fetchRanking(slug) {
  for (let attempt = 0; ; attempt++) {
    await delay(800);
    try {
      const response = await fetch('https://leetcode.cn/graphql/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Referer: `https://leetcode.cn/problems/${slug}/solutions/`,
        },
        body: JSON.stringify({ query, operationName: 'questionSolutionArticles', variables: { slug } }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429 && attempt < 3) {
        await delay(Math.max(60, Number(response.headers.get('retry-after')) || 0) * 1000);
        continue;
      }
      if (!response.ok) throw new Error('力扣 HTTP ' + response.status);
      const { data, errors } = await response.json();
      if (errors?.length || !data) throw new Error(errors?.[0]?.message || '未返回数据');
      return data;
    } catch (error) {
      if (attempt >= 2) throw new Error(slug + ' 更新失败，已保留原快照', { cause: error });
      await delay(2000 * (attempt + 1));
    }
  }
}

const links = {};
const seen = new Set();
for (const { id, slug } of problems) {
  if (!rankedProblemIds.has(id)) continue;
  const { question, questionSolutionArticles } = await fetchRanking(slug);
  if (
    Number(question?.questionFrontendId) !== id ||
    question?.titleSlug !== slug ||
    questionSolutionArticles?.edges?.length !== 3
  ) {
    throw new Error(`#${id} 题号、路径或题解数量不符，已保留原快照`);
  }
  let previous = Infinity;
  const articles = questionSolutionArticles.edges.map(({ node }) => {
    const { slug: article, title, topic, author, upvoteCount: votes } = node;
    const name = author?.profile?.realName?.trim() || author?.profile?.userSlug;
    if (
      typeof article !== 'string' ||
      !/^[a-z0-9_-]+$/i.test(article) ||
      !Number.isSafeInteger(topic?.id) ||
      topic.id <= 0 ||
      seen.has(topic.id) ||
      !title?.trim() ||
      !name ||
      !Number.isSafeInteger(votes) ||
      votes < 0 ||
      votes > previous
    ) {
      throw new Error(`#${id} 题解数据、排序或文章编号异常：${article}，已保留原快照`);
    }
    seen.add(topic.id);
    previous = votes;
    return { id: topic.id, slug: article, title: title.trim(), author: name, votes };
  });
  links[id] = { slug, articles };
  if (seen.size % 30 === 0) console.log(`已核对 ${seen.size / 3} 题`);
}
if (Object.keys(links).length !== rankedProblemIds.size) throw new Error('未覆盖全部内置题目');
const updated = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date());
// 全部排名通过校验后才落盘。先完成暂存，替换中途出错则还原本次已写的文件。
const plans = [];
const committed = [];
try {
  for (const p of problems.filter(p => rankedProblemIds.has(p.id))) {
    const dest = join(catalog, directoryName(p), 'references.json');
    const temp = dest + '.' + process.pid + '.tmp';
    const previous = await readFile(dest);
    const source = JSON.stringify({ updated, ...links[p.id] }, null, 2) + '\n';
    plans.push({ dest, temp, previous });
    await writeFile(temp, source, { flag: 'wx' });
  }
  for (const item of plans) {
    await rename(item.temp, item.dest);
    committed.push(item);
  }
} catch (error) {
  for (const { dest, previous } of committed) await writeFile(dest, previous);
  throw error;
} finally {
  for (const { temp } of plans) await rm(temp, { force: true });
}
console.log('已更新 ' + seen.size + ' 条高赞题解链接，日期 ' + updated);
