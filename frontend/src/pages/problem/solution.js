import { loadSolutionGuide } from '../../components/solution-guide.js';
import { renderTabbedCodeBlock } from '../../components/codeblock.js';
import { md } from '../../utils/markdown.js';
import { loadPySolutions } from '../../../../problems/py-solutions/index.js';
import { TARGET_SVG } from './icons.js';
import { escapeHtml } from './format.js';

export function mountSolution(workspace) {
const { problem, state, session } = workspace;
  let pySolData = undefined; // undefined=未加载, null=无数据, object=已加载
  let pySolLoading = false;
  let guideHtml = '';

  function ensureSolutions() {
    if (pySolData !== undefined || pySolLoading) return;
    pySolLoading = true;
    Promise.all([loadPySolutions(problem.id).catch(() => null), loadSolutionGuide(problem).catch(() => '')])
      .then(([data, guide]) => {
        if (session.disposed) return;
        guideHtml = guide;
        pySolData = data || null;
        if (pySolData && Array.isArray(pySolData.approaches) && pySolData.approaches.length) {
          const optIdx = pySolData.approaches.findIndex((a) => a.optimal);
          state.approachIdx = optIdx >= 0 ? optIdx : 0;
        }
        pySolLoading = false;
        if (state.tab === 'solution' && state.revealed) workspace.description.renderPanel();
      });
  }

  function buildSolutionCodeBlock(activeApproach = null) {
    const mode = state.solMode === 'acm' ? 'acm' : 'core';
    const modeSols = problem.solutions[mode] || {};
    const hasAcm = Boolean(problem.solutions.acm && Object.keys(problem.solutions.acm).length);
    const pyCode = mode === 'core' && activeApproach?.code ? activeApproach.code : (modeSols.python || '');
    const tabs = [
      { id: 'python', label: 'Python3', lang: 'python', code: pyCode },
      { id: 'javascript', label: 'JavaScript', lang: 'javascript', code: modeSols.javascript || '' },
      { id: 'cpp', label: 'C++', lang: 'cpp', code: modeSols.cpp || '' },
      { id: 'java', label: 'Java', lang: 'java', code: modeSols.java || '' },
      { id: 'go', label: 'Go', lang: 'go', code: modeSols.go || '' },
    ].filter((t) => Boolean(t.code));

    const activeId = tabs.some((t) => t.id === state.solLang) ? state.solLang : (tabs[0]?.id || 'python');
    const refNote = activeApproach && (activeId !== 'python' || mode === 'acm')
      ? '<span class="code-ref-note">独立参考代码</span>'
      : '';
    const modeToggle = hasAcm
      ? `<div class="code-mode-toggle" role="group" aria-label="题解代码模式">
          <button type="button" data-sol-mode="core" class="${mode === 'core' ? 'active' : ''}" aria-pressed="${mode === 'core'}">核心</button>
          <button type="button" data-sol-mode="acm" class="${mode === 'acm' ? 'active' : ''}" aria-pressed="${mode === 'acm'}">ACM</button>
        </div>`
      : '';
    return renderTabbedCodeBlock({ tabs, activeId, extraHtml: refNote + modeToggle, groupId: 'problem-sol' });
  }

  function solutionHtml() {
    if (pySolLoading) return '<div class="sol-loading-tip">正在加载题解…</div>';
    const approaches = Array.isArray(pySolData?.approaches) ? pySolData.approaches : [];

    if (approaches.length) {
      const activeIdx = state.approachIdx >= 0 && state.approachIdx < approaches.length ? state.approachIdx : 0;
      const active = approaches[activeIdx];
      const reqBanner = pySolData.requirement
        ? `<div class="sol-req-banner">${TARGET_SVG}<span>${escapeHtml(pySolData.requirement)}</span></div>`
        : '';
      const compareRows = approaches
        .map((item, idx) => {
          const isSelected = idx === activeIdx;
          const badges = [
            item.optimal ? '<span class="sol-mini-badge opt">推荐</span>' : '',
            item.meetsRequirement ? '<span class="sol-mini-badge req">达标</span>' : '',
          ].join('');
          return `
            <tr class="sol-compare-row${isSelected ? ' active' : ''}" data-approach-idx="${idx}" tabindex="0" role="button" aria-pressed="${isSelected}">
              <td><span class="sol-method-num">方法 ${idx + 1}</span><span class="sol-method-name">${escapeHtml(item.name)}</span>${badges}</td>
              <td class="tabular"><code>${escapeHtml(item.time)}</code></td>
              <td class="tabular"><code>${escapeHtml(item.space)}</code></td>
            </tr>`;
        })
        .join('');

      const activeBadges = [
        `<span class="sol-cx-pill">时间 <strong>${escapeHtml(active.time)}</strong></span>`,
        `<span class="sol-cx-pill">空间 <strong>${escapeHtml(active.space)}</strong></span>`,
        active.optimal ? '<span class="sol-cx-pill opt">推荐</span>' : '',
        active.meetsRequirement ? '<span class="sol-cx-pill req">满足复杂度要求</span>' : '',
      ].join('');

      return `
        <div class="solution-block sol-sections">
          ${guideHtml}
          ${reqBanner}
          <section class="sol-card sol-py-card">
            <div class="sol-card-head">
              <span class="sol-card-title"><span class="sol-step">01</span>多解法与复杂度对比</span>
              <span class="tag">共 ${approaches.length} 种方法</span>
            </div>
            <div class="sol-compare-wrap">
              <table class="sol-compare-table" aria-label="多解法复杂度对比">
                <thead>
                  <tr><th>解法（点击切换）</th><th>时间复杂度</th><th>空间复杂度</th></tr>
                </thead>
                <tbody>${compareRows}</tbody>
              </table>
            </div>
            <div class="sol-approach-detail">
              <div class="sol-approach-head">
                <span class="sol-approach-title">方法 ${activeIdx + 1}：${escapeHtml(active.name)}</span>
                <div class="sol-complexity-bar">${activeBadges}</div>
              </div>
              <div class="sol-card-body sol-approach-summary">${md(active.summary)}</div>
              ${buildSolutionCodeBlock(active)}
            </div>
          </section>
          <details class="sol-card sol-collapse-card"${state.solCollapseOpen ? ' open' : ''}>
            <summary class="sol-card-head sol-collapse-head">
              <span class="sol-card-title"><span class="sol-step">02</span>详细思路与代码拆解</span>
              <span class="sol-collapse-tip">展开查看</span>
            </summary>
            <div class="sol-card-body sol-collapse-body">
              ${md(problem.idea)}
              ${problem.explanation ? `<div class="sol-divider"></div>${md(problem.explanation)}` : ''}
            </div>
          </details>
        </div>`;
    }

    return `
      <div class="solution-block sol-sections">
        ${guideHtml}
        <section class="sol-card">
          <div class="sol-card-head">
            <span class="sol-card-title"><span class="sol-step">01</span>核心思路</span>
          </div>
          <div class="sol-card-body">${md(problem.idea)}</div>
        </section>
        <section class="sol-card">
          <div class="sol-card-head">
            <span class="sol-card-title"><span class="sol-step">02</span>代码拆解</span>
          </div>
          <div class="sol-card-body">${md(problem.explanation)}</div>
        </section>
        <section class="sol-card">
          <div class="sol-card-head">
            <span class="sol-card-title"><span class="sol-step">03</span>参考代码</span>
          </div>
          ${buildSolutionCodeBlock(null)}
        </section>
      </div>`;
  }


return { ensureSolutions, solutionHtml };
}
