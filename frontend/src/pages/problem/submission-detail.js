import { describeSubmission } from '../../components/submission-list.js';
import { highlightCode } from '../../components/codeblock.js';
import { loadSubmission } from '../../services/account.js';
import { escapeHtml } from './format.js';

function failureHtml(entry, detail, exam) {
  const { status } = entry.submission;
  if (status === 'pass') return '';
  if ((exam || entry.submission.exam) && status !== 'compileError')
    return '<p class="submission-note">考试模式不展示失败用例。</p>';
  const fields = [
    ['错误信息', detail.error],
    ['输入', detail.input],
    ['预期输出', detail.expected],
    ['实际输出', detail.actual],
  ].filter(([, value]) => typeof value === 'string');
  if (!fields.length) return '';
  const title = status === 'compileError' ? '编译信息' : '首个失败用例';
  return `<details class="submission-failure" open>
    <summary>${title}${detail.errorLine ? ' · 第 ' + Number(detail.errorLine) + ' 行' : ''}</summary>
    ${fields.map(([name, value]) => `<div><span>${name}</span><pre>${escapeHtml(value || '（空）')}</pre></div>`).join('')}
  </details>`;
}

// 仅在主动比较时创建只读模型，关闭弹窗或退出比较时立即释放。
function compareCode(container, original, modified, lang) {
  const monaco = window.monaco;
  if (original === modified) {
    container.innerHTML = '<p class="submission-note">本次提交与对应草稿完全一致。</p>';
    return;
  }
  if (!monaco?.editor?.createDiffEditor) {
    container.innerHTML = `<div class="submission-plain-diff"><pre>${escapeHtml(original)}</pre><pre>${escapeHtml(modified)}</pre></div>`;
    return;
  }
  const viewer = monaco.editor.createDiffEditor(container, {
    readOnly: true,
    domReadOnly: true,
    automaticLayout: true,
    renderSideBySide: container.clientWidth > 680,
    minimap: { enabled: false },
    ignoreTrimWhitespace: false,
    scrollBeyondLastLine: false,
    renderOverviewRuler: false,
    fontSize: 13,
    lineNumbersMinChars: 3,
    padding: { top: 10, bottom: 10 },
    originalAriaLabel: '提交代码',
    modifiedAriaLabel: '对应草稿',
  });
  const models = {
    original: monaco.editor.createModel(original, lang),
    modified: monaco.editor.createModel(modified, lang),
  };
  viewer.setModel(models);
  return () => {
    viewer.dispose();
    models.original.dispose();
    models.modified.dispose();
  };
}

export function openSubmission(workspace, entry) {
  const { state, session, problem, controls } = workspace;
  const info = describeSubmission(entry);
  const dialog = document.createElement('dialog');
  dialog.className = 'submission-dialog';
  dialog.setAttribute('aria-labelledby', 'submission-heading');
  dialog.innerHTML = `
    <header>
      <h2 id="submission-heading">${problem.id}. ${escapeHtml(problem.title)}</h2>
      <button type="button" class="submission-close" aria-label="关闭提交详情" autofocus>×</button>
    </header>
    <div class="submission-overview">
      <div>
        <strong class="submission-outcome ${entry.outcome}">${info.label}</strong>
        ${info.count !== '—' ? `<span>通过 ${info.count} 个用例</span>` : ''}
        ${info.runtime !== '—' ? `<span>运行时间 ${info.runtime}</span>` : ''}
      </div>
      <div>
        <span>${info.lang} · ${info.mode}${entry.submission.legacyInput ? ' · 旧版 input' : ''}</span>
        ${entry.submission.exam ? '<span>考试模式</span>' : ''}
        <time>${info.when}</time>
      </div>
    </div>
    <div class="submission-content"><p role="status" class="submission-note">正在读取提交代码…</p></div>
    <footer hidden></footer>`;
  const $ = selector => dialog.querySelector(selector);
  const content = $('.submission-content');
  const footer = $('footer');
  let stopCompare;
  function close() {
    stopCompare?.();
    stopCompare = null;
    dialog.close();
    dialog.remove();
  }
  $('.submission-close').onclick = close;
  dialog.oncancel = event => {
    event.preventDefault();
    close();
  };
  dialog.onclick = event => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        close();
    }
  };
  document.body.append(dialog);
  dialog.showModal();

  function show(detail) {
    const code = detail.code;
    const lines = code.split('\n').length;
    const numbers = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
    content.innerHTML =
      failureHtml(entry, detail, state.judgeMode === 'exam') +
      `
      <div class="submission-code-head">
        <strong>提交代码</strong>
        <button class="btn small" type="button" data-compare aria-pressed="false">对比草稿</button>
        <button class="btn small" type="button" data-copy>复制代码</button>
      </div>
      <pre class="submission-code" tabindex="0"><span aria-hidden="true">${numbers}</span><code>${highlightCode(code, entry.lang)}</code></pre>
      <div class="submission-diff" hidden></div>`;
    footer.hidden = false;
    footer.innerHTML = `<span role="status">${info.lang} · ${info.mode}${entry.submission.legacyInput ? ' · 旧版 input' : ''}</span>
      <button class="btn small" type="button" data-cancel hidden>取消</button>
      <button class="btn small primary" type="button" data-load>载入编辑器</button>`;
    const copy = $('[data-copy]');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(code);
        copy.textContent = '已复制';
      } catch {
        copy.textContent = '请手动复制';
      }
      setTimeout(() => {
        copy.textContent = '复制代码';
      }, 1800);
    };
    const compare = $('[data-compare]');
    const diff = $('.submission-diff');
    const preview = $('.submission-code');
    const failure = content.querySelector('.submission-failure, .submission-note');
    compare.onclick = () => {
      const enabled = diff.hidden;
      stopCompare?.();
      stopCompare = null;
      diff.replaceChildren();
      preview.hidden = enabled;
      if (failure) failure.hidden = enabled;
      diff.hidden = !enabled;
      content.scrollTop = 0;
      compare.setAttribute('aria-pressed', String(enabled));
      compare.textContent = enabled ? '查看代码' : '对比草稿';
      $('.submission-code-head strong').textContent = enabled ? '提交代码 → 对应草稿' : '提交代码';
      if (enabled) {
        stopCompare = compareCode(diff, code, controls.submissionDraft(entry).code, entry.lang);
      }
    };
    const load = $('[data-load]');
    const cancel = $('[data-cancel]');
    const note = $('footer span');
    const original = note.textContent;
    cancel.onclick = () => {
      cancel.hidden = true;
      note.textContent = original;
      load.textContent = '载入编辑器';
      load.focus();
    };
    load.onclick = () => {
      if (state.running) {
        note.textContent = '请等待当前判题结束。';
        return;
      }
      if (cancel.hidden) {
        note.textContent = `将替换本题 ${original} 的草稿，其他草稿不变。`;
        cancel.hidden = false;
        load.textContent = '确认载入';
        cancel.focus();
        return;
      }
      if (controls.restoreSubmission(entry, code)) close();
      else note.textContent = '草稿保存失败，请先复制代码。';
    };
  }

  async function fetchDetail() {
    try {
      const detail = await loadSubmission(problem.id, entry.submission.id);
      if (!dialog.open || session.disposed) return;
      if (detail) show(detail);
      else content.innerHTML = '<p class="submission-note">这条记录未保留代码，仍可查看判题结果。</p>';
    } catch {
      if (!dialog.open || session.disposed) return;
      content.innerHTML =
        '<p class="submission-note">读取提交代码失败。<button type="button" class="btn small">重试</button></p>';
      content.querySelector('button').onclick = fetchDetail;
    }
  }
  fetchDetail();
  return { close };
}
