import { LANG_LABEL } from '../../../shared/languages.js';
import { escapeHtml } from '../utils/html.js';

const PAGE_SIZE = 20;
const modes = { core: '核心代码', acm: 'ACM' };
const statuses = {
  pass: '通过',
  wrongAnswer: '答案错误',
  runtimeError: '运行错误',
  compileError: '编译错误',
  timeout: '执行超时',
};
const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export function describeSubmission(item) {
  const meta = item.submission;
  const status = meta?.status ?? item.outcome;
  const label = Object.hasOwn(statuses, status)
    ? statuses[status]
    : status === 'error'
      ? '运行错误'
      : '未通过';
  const when = dateFormat.format(item.at);
  const lang = Object.hasOwn(LANG_LABEL, item.lang) ? LANG_LABEL[item.lang] : '语言未知';
  const mode = Object.hasOwn(modes, item.mode) ? modes[item.mode] : '模式未知';
  const runtime = meta?.timeMs == null ? '—' : `${Number(meta.timeMs.toFixed(2))} ms`;
  const count = meta?.total ? `${meta.passed}/${meta.total}` : '—';
  return { status, label, when, lang, mode, runtime, count };
}

function select(name, label, choices) {
  return `<select aria-label="筛选${label}" data-filter="${name}">
    <option value="">全部${label}</option>
    ${Object.entries(choices)
      .map(([key, text]) => `<option value="${key}">${text}</option>`)
      .join('')}
  </select>`;
}

// 题目工作台和个人看板共用筛选与展示逻辑。列表只处理判题摘要。
export function mountSubmissionList(host, { profile = false, onOpen } = {}) {
  const root = document.createElement('div');
  root.className = 'submission-list' + (profile ? ' across-problems' : '');
  root.innerHTML = `
    <div class="submission-filters">
      ${profile ? '<input type="search" placeholder="题号或题名" aria-label="搜索提交的题目">' : ''}
      ${select('status', '结果', { ...statuses, rejected: '全部未通过' })}
      ${select('lang', '语言', LANG_LABEL)}
      ${select('mode', '模式', modes)}
      <span class="submission-count tabular" role="status"></span>
    </div>
    <div class="submission-rows"></div>`;
  host.replaceChildren(root);
  const filters = root.querySelector('.submission-filters');
  const rows = root.querySelector('.submission-rows');
  const count = root.querySelector('.submission-count');
  const search = root.querySelector('input');
  let items = [],
    filtered = [],
    page = 0;

  function render() {
    filters.hidden = !items.length;
    const value = key => filters.querySelector(`[data-filter="${key}"]`).value;
    const mode = value('mode'),
      lang = value('lang'),
      status = value('status');
    const keyword = search?.value.trim().toLowerCase();
    filtered = items.filter(
      item =>
        (!mode || item.mode === mode) &&
        (!lang || item.lang === lang) &&
        (!keyword || item.title.toLowerCase().includes(keyword)) &&
        (!status ||
          (status === 'rejected'
            ? item.outcome !== 'pass'
            : (item.submission?.status ?? item.outcome) === status)),
    );
    const total = filtered.length;
    const pages = Math.ceil(total / PAGE_SIZE);
    page = Math.max(0, Math.min(page, pages - 1));
    count.textContent = `共 ${total} 次`;
    if (!total) {
      rows.innerHTML = `<div class="submission-empty">${
        items.length
          ? '没有符合条件的提交。<button type="button" data-reset-filters>清除筛选</button>'
          : '暂无正式提交。点击「保存并提交」后可在这里回看代码。'
      }</div>`;
      return;
    }
    const start = page * PAGE_SIZE;
    const today = dateFormat.format(Date.now()).slice(0, 10);
    const head = `<div class="submission-columns" aria-hidden="true">
      ${profile ? '<span>题目</span>' : ''}
      <span>结果</span><span>语言 · 模式</span><span>通过用例</span><span>运行时间</span><span>提交时间</span>
    </div>`;
    rows.innerHTML =
      head +
      filtered
        .slice(start, start + PAGE_SIZE)
        .map((item, index) => {
          const info = describeSubmission(item);
          const time = info.when.startsWith(today)
            ? info.when.slice(11)
            : info.when.slice(info.when.startsWith(today.slice(0, 4)) ? 5 : 0, -3);
          const hasCode = !!item.submission;
          const title = profile ? `<span class="submission-title">${escapeHtml(item.title)}</span>` : '';
          const content = `${title}
        <span class="submission-outcome ${item.outcome}">${info.label}</span>
        <span class="submission-language">${info.lang}<span> · ${info.mode}</span></span>
        <span class="submission-tests tabular">${info.count}</span>
        <span class="submission-runtime tabular">${info.runtime}</span>
        <time class="tabular" title="${info.when}">${time}</time>
        ${hasCode ? '<span class="submission-chevron" aria-hidden="true">›</span>' : '<span class="submission-legacy">无代码</span>'}`;
          const attrs = `class="submission-row submission-columns" data-submission-row="${start + index}"`;
          if (profile) {
            const query = hasCode ? 'submission=' + encodeURIComponent(item.submission.id) : 'history=1';
            return `<a ${attrs} href="#/problem/${item.problemId}?${query}">${content}</a>`;
          }
          return hasCode
            ? `<button type="button" ${attrs}>${content}</button>`
            : `<div ${attrs} title="旧版仅记录了判题结果">${content}</div>`;
        })
        .join('') +
      (pages > 1
        ? `<div class="submission-pages">
      <button type="button" class="btn small" data-page="-1" ${page === 0 ? 'disabled' : ''}>上一页</button>
      <span class="tabular">${page + 1} / ${pages}</span>
      <button type="button" class="btn small" data-page="1" ${page === pages - 1 ? 'disabled' : ''}>下一页</button>
    </div>`
        : '');
  }

  function refilter() {
    page = 0;
    render();
  }
  filters.addEventListener('change', refilter);
  search?.addEventListener('input', refilter);
  rows.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-reset-filters')) {
      for (const field of filters.querySelectorAll('input,select')) field.value = '';
      refilter();
    } else if (button.dataset.page) {
      page += Number(button.dataset.page);
      render();
      filters.scrollIntoView({ block: 'nearest' });
      rows
        .querySelector('button[data-submission-row], a[data-submission-row]')
        ?.focus({ preventScroll: true });
    } else if (button.dataset.submissionRow) {
      onOpen(filtered[Number(button.dataset.submissionRow)]);
    }
  });
  return {
    update(next) {
      items = next;
      render();
    },
  };
}
