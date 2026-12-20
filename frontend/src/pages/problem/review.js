import { refreshReviewBadge } from '../../components/topbar.js';
import { isReviewComplete } from '../../../../shared/records/review.js';
import {
  addMistake,
  removeMistake,
  isMistake,
  recordProblemReview,
  getLearningState,
} from '../../services/account.js';
import { STAR_SVG, STAR_FILLED_SVG } from './icons.js';

export function mountReview(workspace) {
  const { container, problem, session, $, resultsBody, reportStorage } = workspace;
  function reviewProgressText(review) {
    if (!review) return '';
    if (isReviewComplete(review)) return '三轮复习已完成';
    return `复习进度 ${review.stage}/3`;
  }

  function reviewBannerHtml(verdict, assisted) {
    if (session.lastSubmission?.reviewDone || !isMistake(problem.id)) return '';
    const learning = getLearningState().problems[String(problem.id)];
    const review = learning?.review;
    if (!review || isReviewComplete(review)) return '';
    if (verdict.status === 'pass' && !assisted) {
      return `<div class="review-banner" role="group" aria-label="复习确认">
        <span>记为复习通过？</span>
        <button type="button" class="btn small" id="review-pass-btn">确认</button>
        <button type="button" class="btn small" id="review-ignore-btn">忽略</button>
        <span class="review-status" role="status" aria-live="polite"></span>
      </div>`;
    }
    if (verdict.status === 'pass' && assisted) {
      return `<div class="review-banner"><span>本次计为借助，复习未推进。</span></div>`;
    }
    if (verdict.status === 'fail') {
      return `<div class="review-banner" role="group" aria-label="复习确认">
        <span>本次未通过。</span>
        <button type="button" class="btn small" id="review-fail-btn">记为复习未通过</button>
        <span class="review-status" role="status" aria-live="polite"></span>
      </div>`;
    }
    return '';
  }

  function bindReviewBanner() {
    const status = resultsBody.querySelector('.review-status');
    const afterMark = () => {
      session.lastSubmission.reviewDone = true;
      const learning = getLearningState().problems[String(problem.id)];
      const text = reviewProgressText(learning?.review);
      status.textContent = text;
      status.closest('.review-banner').replaceChildren(status);
      refreshReviewBadge(container);
      updateMistakeBtn();
    };
    $('#review-pass-btn')?.addEventListener('click', () => {
      const result = recordProblemReview(problem.id, true);
      if (!reportStorage(result, '记录复习')) return;
      afterMark();
    });
    $('#review-ignore-btn')?.addEventListener('click', () => {
      session.lastSubmission.reviewDone = true;
      $('#review-pass-btn').closest('.review-banner').remove();
    });
    $('#review-fail-btn')?.addEventListener('click', () => {
      const result = recordProblemReview(problem.id, false);
      if (!reportStorage(result, '记录复习')) return;
      afterMark();
    });
  }

  resultsBody.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy-result]');
    if (!button || button.disabled) return;
    const label = button.textContent;
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(button.dataset.copyResult);
      button.textContent = '已复制';
    } catch {
      button.textContent = '复制失败';
    }
    setTimeout(() => {
      button.textContent = label;
      button.disabled = false;
    }, 1400);
  });

  // ---------- 错题集 ----------

  function updateMistakeBtn() {
    const saved = isMistake(problem.id);
    const btn = $('#mistake-btn');
    const review = saved && getLearningState().problems[String(problem.id)]?.review;
    const progress = review ? reviewProgressText(review) : '';
    btn.innerHTML = `${saved ? STAR_FILLED_SVG : STAR_SVG}<span>错题</span>${review ? `<span class="mistake-progress">${review.stage}/3</span>` : ''}`;
    btn.title = saved ? '已在错题集，点击移除' + (progress ? ' · ' + progress : '') : '加入错题集';
    btn.setAttribute('aria-label', btn.textContent + ' · ' + btn.title);
    btn.classList.toggle('is-saved', saved);
    btn.setAttribute('aria-pressed', String(saved));
  }
  $('#mistake-btn').addEventListener('click', () => {
    const result = isMistake(problem.id) ? removeMistake(problem.id) : addMistake(problem.id);
    if (!reportStorage(result, '更新错题集')) return;
    if (!isMistake(problem.id)) resultsBody.querySelector('.review-banner')?.remove();
    refreshReviewBadge(container);
    updateMistakeBtn();
  });

  return { reviewBannerHtml, bindReviewBanner, updateMistakeBtn };
}
