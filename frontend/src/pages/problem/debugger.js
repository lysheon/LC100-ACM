import { debugPython } from '../../../../judge/engine/index.js';
import { escapeHtml } from './format.js';

export function mountDebugger(workspace) {
  const { problem, state, session, $, runStatus, validRoute } = workspace;
  // ---------- Python 断点单步调试 ----------
  const debugBtn = $('#debug-btn');
  const debugPanel = $('#debug-panel');
  const debugEmpty = $('#debug-empty');
  const debugStepEl = $('#debug-step');
  const debugBodyEl = $('#debug-body');
  let dbgTrace = null;
  let dbgIdx = 0;

  function stopDebug() {
    session.debugToken += 1;
    if (debugBtn.disabled) runStatus.textContent = '';
    debugBtn.disabled = false;
    dbgTrace = null;
    dbgIdx = 0;
    debugPanel.hidden = true;
    debugEmpty.hidden = false;
    session.editor?.clearDebugLine?.();
  }

  function renderDebugStep() {
    if (!dbgTrace || !dbgTrace.steps.length) return;
    const step = dbgTrace.steps[dbgIdx];
    const prevLocals = dbgIdx > 0 ? dbgTrace.steps[dbgIdx - 1].locals : {};
    session.editor?.setDebugLine?.(step.line);
    const total = dbgTrace.steps.length;
    const trunc = dbgTrace.truncated ? ' (已截断)' : '';
    debugStepEl.textContent = `第 ${step.line} 行 · 步 ${dbgIdx + 1}/${total}${trunc}`;
    $('#dbg-prev').disabled = dbgIdx <= 0;
    $('#dbg-next').disabled = dbgIdx >= total - 1;
    $('#dbg-continue').disabled = dbgIdx >= total - 1;

    const entries = Object.entries(step.locals || {});
    const varsHtml = entries.length
      ? `<div class="debug-vars">${entries
          .map(([k, v]) => {
            const changed = dbgIdx > 0 && prevLocals[k] !== v;
            const full = `${k} = ${v}`;
            return `<button type="button" class="debug-var${changed ? ' changed' : ''}" title="${escapeHtml(full)}（点击展开/收起）" aria-expanded="false"><span class="debug-k">${escapeHtml(k)}</span><span class="debug-v">${escapeHtml(v)}</span></button>`;
          })
          .join('')}</div>`
      : '<div class="debug-empty">当前行暂无局部变量</div>';
    const stackHtml =
      step.stack && step.stack.length > 0
        ? `<div class="debug-meta">调用栈：<code>${step.stack.map((f, idx) => (idx === step.stack.length - 1 ? `<strong>${escapeHtml(f)}</strong>` : escapeHtml(f))).join(' → ')}</code></div>`
        : '';
    const outHtml = step.stdout
      ? `<div class="debug-meta">输出：<pre class="stdout" style="margin-top:4px">${escapeHtml(step.stdout)}</pre></div>`
      : '';
    const endHtml =
      dbgIdx === total - 1
        ? dbgTrace.error
          ? `<div class="debug-meta has-fail">运行异常：${escapeHtml(dbgTrace.error)}</div>`
          : dbgTrace.result !== null && dbgTrace.result !== undefined
            ? `<div class="debug-meta all-pass">返回值：<code>${escapeHtml(dbgTrace.result)}</code></div>`
            : ''
        : '';
    debugBodyEl.innerHTML = stackHtml + varsHtml + outHtml + endHtml;
  }

  async function startDebug() {
    if (
      state.lang !== 'python' ||
      !session.editor ||
      state.running ||
      debugBtn.disabled ||
      $('#custom-run').disabled
    )
      return;
    workspace.draft.cancelSyntaxCheck();
    workspace.draft.flushDraft();
    stopDebug();
    const token = ++session.debugToken;
    workspace.console.setConsoleTab('debug', { expand: true });
    if (workspace.mobile.mobileMedia.matches) workspace.mobile.showMobileTab('result');
    debugBtn.disabled = true;
    runStatus.textContent = '正在采集单步轨迹…';
    try {
      const res = await debugPython({
        code: session.editor.getValue(),
        problem,
        mode: state.mode,
        customInput: $('#custom-input')?.value || '',
        onStatus: stage => {
          if (!validRoute(token, session.debugToken)) return;
          runStatus.textContent = stage === 'loading' ? '正在加载 Python 环境…' : '正在采集单步轨迹…';
        },
      });
      if (!validRoute(token, session.debugToken)) return;
      debugEmpty.hidden = true;
      debugPanel.hidden = false;
      if (res.compileError) {
        debugStepEl.textContent = '调试出错';
        debugBodyEl.innerHTML = `<div class="has-fail">${escapeHtml(res.compileError)}</div>`;
        if (res.errorLine) session.editor.setError(res.errorLine, res.compileError);
        return;
      }
      const steps = Array.isArray(res.steps) ? res.steps : [];
      if (!steps.length) {
        debugStepEl.textContent = '无可调试步骤';
        debugBodyEl.innerHTML = '<div class="debug-empty">代码未执行到任何语句。</div>';
        return;
      }
      dbgTrace = res;
      const bps = session.editor.getBreakpoints ? session.editor.getBreakpoints() : new Set();
      const firstHit = bps.size ? steps.findIndex(s => bps.has(s.line)) : -1;
      dbgIdx = firstHit >= 0 ? firstHit : 0;
      renderDebugStep();
    } catch (err) {
      if (!validRoute(token, session.debugToken)) return;
      debugEmpty.hidden = true;
      debugPanel.hidden = false;
      debugStepEl.textContent = '调试失败';
      debugBodyEl.innerHTML = `<div class="has-fail">${escapeHtml(String(err))}</div>`;
    } finally {
      if (validRoute(token, session.debugToken)) {
        debugBtn.disabled = false;
        runStatus.textContent = '';
      }
    }
  }

  debugBtn.addEventListener('click', startDebug);
  $('#dbg-stop').addEventListener('click', stopDebug);
  debugBodyEl.addEventListener('click', e => {
    const card = e.target.closest('.debug-var');
    if (!card) return;
    const expanded = card.classList.toggle('expanded');
    card.setAttribute('aria-expanded', String(expanded));
  });
  $('#dbg-prev').addEventListener('click', () => {
    if (dbgTrace && dbgIdx > 0) {
      dbgIdx -= 1;
      renderDebugStep();
    }
  });
  $('#dbg-next').addEventListener('click', () => {
    if (dbgTrace && dbgIdx < dbgTrace.steps.length - 1) {
      dbgIdx += 1;
      renderDebugStep();
    }
  });
  $('#dbg-continue').addEventListener('click', () => {
    if (!dbgTrace) return;
    const bps = session.editor?.getBreakpoints ? session.editor.getBreakpoints() : new Set();
    let nextHit = -1;
    for (let i = dbgIdx + 1; i < dbgTrace.steps.length; i++) {
      if (bps.has(dbgTrace.steps[i].line)) {
        nextHit = i;
        break;
      }
    }
    dbgIdx = nextHit >= 0 ? nextHit : dbgTrace.steps.length - 1;
    renderDebugStep();
  });

  function updateHint() {
    const isPy = state.lang === 'python';
    debugBtn.hidden = !isPy;
    $('#console-tab-debug').hidden = !isPy;
    if (!isPy && state.consoleTab === 'debug') workspace.console.setConsoleTab('result', { expand: false });
  }

  function onEdit() {
    if (dbgTrace || debugBtn.disabled || !debugPanel.hidden) stopDebug();
  }
  return { onEdit, stopDebug, updateHint };
}
