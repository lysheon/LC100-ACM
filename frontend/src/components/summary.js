import {
  getProblemSummary,
  saveProblemSummary,
  refreshRecords,
  syncRecords,
  syncError,
} from '../services/account.js';

// 一道题只创建一个编辑器。切换语言、模式或页签时保留输入和光标。
export function createSummaryEditor(problemId) {
  const panel = document.createElement('div');
  panel.className = 'summary-panel';
  panel.innerHTML = `
    <div class="summary-head">
      <label for="problem-summary">我的总结</label>
      <span role="status" aria-live="polite"></span>
      <button class="btn small ghost" type="button" hidden>重试</button>
    </div>
    <textarea id="problem-summary" rows="12" placeholder="记下这道题的解题思路、技巧和容易出错的地方…" spellcheck="false"></textarea>`;
  const input = panel.querySelector('textarea');
  const status = panel.querySelector('[role="status"]');
  const retry = panel.querySelector('button');
  let dirty = false;
  let timer;
  let edit = 0;

  function message(text, failed = false) {
    status.textContent = text;
    status.classList.toggle('warning', failed);
    retry.hidden = !failed;
  }

  function showSaved() {
    if (dirty) return;
    if (syncError) message('尚未同步', true);
    else message(edit || input.value ? '已保存' : '自动保存');
  }

  function flush() {
    clearTimeout(timer);
    if (!dirty) return;
    const result = saveProblemSummary(problemId, input.value);
    if (!result.ok) {
      message('保存失败，请先复制内容', true);
      return;
    }
    dirty = false;
    message('保存中…');
    // 登录时先持久化到本机待同步队列，收到服务器确认后才显示已保存。
    syncRecords().then(showSaved, showSaved);
  }

  async function refresh() {
    if (!panel.isConnected || dirty) return;
    const before = edit;
    await refreshRecords();
    if (!panel.isConnected || dirty || before !== edit) return;
    const latest = getProblemSummary(problemId);
    if (input.value !== latest) input.value = latest;
    showSaved();
  }

  input.addEventListener('input', () => {
    edit++;
    dirty = true;
    message('保存中…');
    clearTimeout(timer);
    timer = setTimeout(flush, 400);
  });
  input.addEventListener('blur', flush);
  retry.addEventListener('click', () => (dirty ? flush() : refresh()));
  const onVisibility = () => (document.hidden ? flush() : refresh());
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', flush);
  window.addEventListener('lc100-sync', showSaved);

  return {
    mount(parent) {
      if (panel.parentNode === parent) return;
      if (!dirty) input.value = getProblemSummary(problemId);
      parent.replaceChildren(panel);
      if (!status.textContent) message('正在同步…');
      refresh();
    },
    flush,
    dispose() {
      flush();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('lc100-sync', showSaved);
    },
  };
}
