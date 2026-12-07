// 知识补充列表页：按推荐学习顺序展示精简卡片（标题 + 1 行副标题 + 核心标签与进度）

import { articles } from '../../knowledge/index.js';
import { problems } from '../../problems/index.js';
import { getDraft, problemStatus } from '../store.js';
import { topbarHtml, bindTopbar } from './topbar.js';

const STATUS_LABEL = { unread: '未读', studying: '学习中', completed: '已完成' };
const DEFAULT_RELATIONS = {
  'sliding-window': [
    { id: 3, stage: 'core', reason: '可变窗口求最长的入门模板' },
    { id: 438, stage: 'practice', reason: '固定长度窗口与字符计数' },
    { id: 76, stage: 'practice', reason: '可变窗口求最短的进阶题' },
  ],
  'stack-queue': [
    { id: 20, stage: 'core', reason: '基础栈与括号匹配' },
    { id: 739, stage: 'core', reason: '单调栈的标准模板' },
    { id: 239, stage: 'practice', reason: '单调队列维护窗口最值' },
    { id: 155, stage: 'practice', reason: '带辅助状态的栈设计' },
  ],
};

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getKnowledgeStatus(slug) {
  const saved = getDraft(`knowledge:${slug}`, 'article', 'state');
  return saved === 'studying' || saved === 'completed' ? saved : 'unread';
}

export function relatedProblems(article) {
  const seen = new Set();
  const related = [];
  const explicit = Array.isArray(article.relatedProblems)
    ? article.relatedProblems
    : DEFAULT_RELATIONS[article.slug] || [];
  for (const entry of explicit) {
    const relation = typeof entry === 'number' ? { id: entry, stage: 'core', reason: '' } : entry;
    const id = Number(relation?.id);
    const problem = problems.find((item) => item.id === id);
    if (!problem || seen.has(id)) continue;
    seen.add(id);
    related.push({ ...problem, relationStage: relation.stage || 'core', relationReason: relation.reason || '' });
  }
  for (const problem of problems) {
    if (seen.has(problem.id)) continue;
    const matchedTags = problem.tags.filter((tag) => article.tags.includes(tag));
    if (!matchedTags.length) continue;
    seen.add(problem.id);
    related.push({
      ...problem,
      relationStage: 'supplement',
      relationReason: `标签补充：${matchedTags.join('、')}`,
    });
  }
  return related;
}

export function renderKnowledge(container) {
  container.innerHTML = `
    ${topbarHtml('knowledge')}
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1>知识补充</h1>
          <p>按推荐学习路径梳理核心算法模板，支持在线编辑运行示例。</p>
        </div>
      </div>

      <div class="kgrid" style="margin-top:16px">
        ${articles
          .map((article, index) => {
            const related = relatedProblems(article);
            const solved = related.filter((problem) => problemStatus(problem.id) === 'solved').length;
            const pct = related.length ? Math.round((solved / related.length) * 100) : 0;
            const status = getKnowledgeStatus(article.slug);
            return `
          <a class="kcard" href="#/knowledge/${escapeHtml(article.slug)}">
            <div class="kcard-top">
              <span class="kcard-step">${status === 'completed' ? '<span class="status-dot done"></span>' : ''}${String(index + 1).padStart(2, '0')} · ${STATUS_LABEL[status]}</span>
              <span class="kcard-count">${related.length ? `${solved}/${related.length} 题` : '基础'}</span>
            </div>
            <div class="kcard-title">${escapeHtml(article.title)}</div>
            <div class="kcard-intro">${escapeHtml(article.intro)}</div>
            <div class="kcard-foot">
              <div class="kcard-tags">
                ${article.tags.slice(0, 3).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
              </div>
            </div>
            ${related.length ? `<div class="kcard-progress" aria-hidden="true"><div style="width:${pct}%"></div></div>` : ''}
          </a>`;
          })
          .join('')}
      </div>
    </div>
  `;

  const unbindTopbar = bindTopbar(container);
  return () => unbindTopbar();
}
