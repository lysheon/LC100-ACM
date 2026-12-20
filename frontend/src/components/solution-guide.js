import { loadEditorial } from '../../../problems/index.js';
import { escapeHtml, md, renderInline } from '../utils/markdown.js';

function topSolutions(problem, ranking) {
  if (!ranking?.articles?.length || ranking.slug !== problem.slug) return '';
  const { updated } = ranking;
  return `
    <section class="sol-card top-solutions" aria-label="力扣高赞题解 TOP 3">
      <div class="sol-card-head">
        <span class="sol-card-title">力扣高赞题解 TOP 3</span>
        <time datetime="${updated}">更新于 ${updated}</time>
      </div>
      <ol>
        ${ranking.articles
          .map(
            ({ id, slug, title, author, votes }, i) => `
          <li>
            <a href="https://leetcode.cn/problems/${encodeURIComponent(problem.slug)}/solutions/${id}/${encodeURIComponent(slug)}/"
               target="_blank" rel="noopener noreferrer" title="${escapeHtml(title)}（新标签页打开）">
              <span class="top-rank">${i + 1}</span>
              <span class="top-article">
                <span class="top-title">${escapeHtml(title)}</span>
                <span class="top-author">${escapeHtml(author)}</span>
              </span>
              <span class="top-votes">${votes} 赞 ↗</span>
            </a>
          </li>`,
          )
          .join('')}
      </ol>
    </section>`;
}

// 只有主动展开题解时才取讲解数据。加载失败仍能查看原有解法和代码。
export async function loadSolutionGuide(problem) {
  const data = await loadEditorial(problem.id).catch(() => null);
  if (!data) return '';
  const ranking = topSolutions(problem, data.references);
  const { guide } = data;
  if (!guide) return ranking;
  return (
    ranking +
    `
    <section class="sol-card solution-guide">
      <div class="sol-card-head">
        <span class="sol-card-title">${renderInline(guide.question)}</span>
      </div>
      <div class="sol-card-body">
        ${md(guide.reason)}
        <div class="guide-label">跟着算一次</div>
        <div class="guide-trace">${md(guide.example)}</div>
        <div class="guide-label guide-error">易错点</div>
        ${md(guide.pitfall)}
      </div>
    </section>`
  );
}
