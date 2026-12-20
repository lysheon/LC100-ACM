import { LANG_LABEL } from '../../../../shared/languages.js';
import { getLearningState } from '../../services/account.js';
import { relativeTime } from './format.js';

export function mountHistory(workspace) {
  const { problem, $ } = workspace;
  function renderProblemHistory() {
    const host = $('#console-history-list');
    const record = getLearningState().problems[String(problem.id)];
    const list = Array.isArray(record?.history) ? [...record.history].reverse() : [];
    if (!list.length) {
      host.innerHTML = '<div class="console-empty">暂无本题提交或自测记录。</div>';
      return;
    }
    const OUTCOME_LABEL = { pass: '通过', fail: '未通过', error: '运行错误' };
    host.innerHTML = `<div class="console-history-list">${list
      .slice(0, 30)
      .map(entry => {
        const isSample = entry.type === 'sample';
        const badgeCls = isSample ? 'sample' : entry.outcome || 'error';
        const badgeText = isSample ? '自测' : OUTCOME_LABEL[entry.outcome] || '错误';
        const modeText = entry.type === 'review' ? '复习确认' : entry.mode === 'acm' ? 'ACM' : '核心代码';
        const langText = entry.lang ? ` · ${LANG_LABEL[entry.lang] || entry.lang}` : '';
        return `<div class="console-history-row">
          <span class="account-outcome ${badgeCls}">${badgeText}</span>
          <span class="console-history-meta">${modeText}${langText}</span>
          <span class="console-history-time tabular">${relativeTime(entry.at)}</span>
        </div>`;
      })
      .join('')}</div>`;
  }

  return { renderProblemHistory };
}
