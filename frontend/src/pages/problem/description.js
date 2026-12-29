import { createSummaryEditor } from '../../components/summary.js';
import { bindCodeCopy } from '../../components/codeblock.js';
import { md } from '../../utils/markdown.js';
import { setAssistState, clearAssistState } from '../../services/account.js';

export function mountDescription(workspace) {
  const { container, problem, state, session, $, panelBody, reportStorage } = workspace;
  // ---------- 左侧：题目描述 / 提示 / 题解 / 总结 ----------
  let summaryEditor;

  function persistAssist() {
    reportStorage(
      setAssistState(problem.id, {
        assisted: state.assisted,
        hintLevel: state.hintLevel,
        revealed: state.revealed,
      }),
      '保存提示状态',
    );
  }

  function assistanceHtml() {
    const hints = Array.isArray(problem.hints) ? problem.hints.slice(0, 4) : [];
    const shown = hints.slice(0, state.hintLevel);
    return `
      <section class="progressive-hints" id="progressive-hints" aria-labelledby="hints-title">
        <h3 id="hints-title">逐级提示</h3>
        ${shown.map((hint, index) => `<div class="hint-level"><strong>提示 ${index + 1}</strong>${md(hint)}</div>`).join('')}
        ${state.hintLevel < hints.length ? `<button type="button" class="btn" id="next-hint-btn">展开提示 ${state.hintLevel + 1}</button>` : ''}
        ${!hints.length ? '<p>本题暂无分层提示。</p>' : ''}
        ${state.assisted ? '<button type="button" class="btn independent-redo" id="independent-redo-btn">独立重做</button>' : ''}
      </section>`;
  }

  function bindAssistanceActions() {
    $('#next-hint-btn')?.addEventListener('click', () => {
      state.hintLevel += 1;
      state.assisted = true;
      persistAssist();
      renderPanel();
      $('#next-hint-btn')?.focus();
    });
    $('#independent-redo-btn')?.addEventListener('click', () => {
      state.assisted = false;
      state.hintLevel = 0;
      state.revealed = false;
      state.tab = 'desc';
      reportStorage(clearAssistState(problem.id), '清除提示状态');
      renderPanel();
      panelBody.focus();
    });
  }

  const meta = $('.head-tags');
  const compactHeader = window.matchMedia('(max-width: 1120px)');
  function placeTags() {
    if (compactHeader.matches) {
      meta.remove();
      panelBody.querySelector('.desc')?.prepend(meta);
    } else {
      $('.phead .spacer').before(meta);
    }
  }
  compactHeader.addEventListener('change', placeTags);

  function renderPanel() {
    container.querySelectorAll('.panel-tabs button').forEach(button => {
      const selected = button.dataset.tab === state.tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    panelBody.setAttribute('aria-labelledby', 'content-tab-' + state.tab);
    if (state.tab === 'summary') {
      summaryEditor ??= createSummaryEditor(problem.id);
      summaryEditor.mount(panelBody);
      return;
    }
    summaryEditor?.flush();
    if (state.tab === 'submissions') {
      panelBody.innerHTML = '<div id="panel-submissions-list"></div>';
      workspace.history.mountPanelHistory($('#panel-submissions-list'));
      return;
    }
    if (state.tab === 'desc') {
      const hints = Array.isArray(problem.hints) ? problem.hints.slice(0, 4) : [];
      const anchor = hints.length
        ? `<a class="hint-anchor" href="#progressive-hints" id="hint-anchor">没思路？本题有 ${hints.length} 条逐级提示 →</a>`
        : '';
      const description =
        state.mode === 'acm'
          ? problem.description
          : problem.description.split(/^### ACM 模式输入输出格式\s*$/m, 1)[0];
      panelBody.innerHTML = `<div class="desc">${anchor}${md(description)}</div>${assistanceHtml()}`;
      placeTags();
      panelBody.querySelectorAll('.desc h3').forEach(h => {
        if (h.textContent.trim() === '提示') h.textContent = '数据范围';
      });
      $('#hint-anchor')?.addEventListener('click', event => {
        event.preventDefault();
        $('#progressive-hints')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      bindAssistanceActions();
      return;
    }
    if (!state.revealed) {
      panelBody.innerHTML = `
        <div class="reveal-box">
          <p>先自己想一想，实在没思路再看题解。</p>
          <p><button type="button" class="btn" id="reveal-btn">显示完整题解（计为借助）</button></p>
          ${state.assisted ? '<button type="button" class="btn independent-redo" id="independent-redo-btn">独立重做</button>' : ''}
        </div>`;
      $('#reveal-btn').addEventListener('click', () => {
        state.revealed = true;
        state.assisted = true;
        persistAssist();
        workspace.solution.ensureSolutions();
        renderPanel();
        panelBody.focus();
      });
      bindAssistanceActions();
      return;
    }
    workspace.solution.ensureSolutions();
    panelBody.innerHTML = `${workspace.solution.solutionHtml()}${assistanceHtml()}`;
    bindAssistanceActions();
    panelBody.querySelectorAll('.sol-compare-row').forEach(row => {
      const selectRow = () => {
        const idx = Number(row.dataset.approachIdx);
        if (
          Number.isFinite(idx) &&
          (idx !== state.approachIdx || state.solLang !== 'python' || state.solMode !== 'core')
        ) {
          state.approachIdx = idx;
          state.solLang = 'python';
          state.solMode = 'core';
          renderPanel();
        }
      };
      row.addEventListener('click', selectRow);
      row.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectRow();
        }
      });
    });
    panelBody.querySelectorAll('[data-code-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.codeTab;
        if (nextLang && nextLang !== state.solLang) {
          state.solLang = nextLang;
          renderPanel();
        }
      });
    });
    panelBody.querySelectorAll('[data-sol-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.solMode;
        if (nextMode && nextMode !== state.solMode) {
          state.solMode = nextMode;
          renderPanel();
        }
      });
    });
    panelBody.querySelector('.sol-collapse-card')?.addEventListener('toggle', event => {
      state.solCollapseOpen = Boolean(event.currentTarget.open);
    });
    bindCodeCopy(panelBody, () => session.disposed);
  }

  const panelScroll = { desc: 0, solution: 0, submissions: 0, summary: 0 };
  const contentTabs = [...container.querySelectorAll('.panel-tabs button')];
  function selectContentTab(tab) {
    if (tab === state.tab) return;
    panelScroll[state.tab] = panelBody.scrollTop;
    state.tab = tab;
    renderPanel();
    panelBody.scrollTop = panelScroll[tab];
  }
  contentTabs.forEach(button => button.addEventListener('click', () => selectContentTab(button.dataset.tab)));
  $('.panel-tabs').addEventListener('keydown', event => {
    const target = workspace.mobile.tabDestination(contentTabs, event);
    if (!target) return;
    selectContentTab(target.dataset.tab);
    target.focus({ preventScroll: true });
  });

  function dispose() {
    summaryEditor?.dispose();

    compactHeader.removeEventListener('change', placeTags);
  }

  return { renderPanel, dispose };
}
