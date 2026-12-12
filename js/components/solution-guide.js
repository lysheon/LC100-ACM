import { md, renderInline } from '../md.js';

// 只有主动展开题解时才取讲解数据。加载失败仍能查看原有解法和代码。
export async function loadSolutionGuide(problem) {
  const { guides } = await import('../solution-guides.js');
  const guide = guides[problem.id];
  if (!guide) return '';
  const url = `https://leetcode.cn/problems/${encodeURIComponent(problem.slug)}/solution/${encodeURIComponent(guide.article)}/`;
  return `
    <section class="sol-card solution-guide">
      <div class="sol-card-head">
        <span class="sol-card-title">${renderInline(guide.question)}</span>
        <a href="${url}" target="_blank" rel="noopener noreferrer">灵茶山艾府原文 ↗</a>
      </div>
      <div class="sol-card-body">
        ${md(guide.reason)}
        <div class="guide-label">跟着算一次</div>
        <div class="guide-trace">${md(guide.example)}</div>
        <div class="guide-label guide-error">易错点</div>
        ${md(guide.pitfall)}
      </div>
    </section>`;
}
