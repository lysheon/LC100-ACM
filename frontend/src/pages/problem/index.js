// 做题页：题面、题解、个人总结、编辑器与控制台

import { createSummaryEditor } from '../../components/summary.js';
import { rankedProblemIds } from '../../../../problems/collections/index.js';
import { caseInput, problemSample, compilerLocation, judge, runCustom, debugPython, isPythonReady, prewarmPython, checkPythonSyntax } from '../../../../judge/engine/index.js';
import { compareAcmOutput } from '../../../../judge/comparators/index.js';
import { createEditor } from '../../editor/index.js';
import { LANG_LABEL, isNodeLanguage } from '../../../../shared/languages.js';
import { editorDraft, NODE_DRAFT } from '../../../../judge/engine/templates.js';
import { enhanceSelect } from '../../components/select.js';
import { loadSolutionGuide } from '../../components/solution-guide.js';
import { topbarHtml, bindTopbar, modKey, refreshReviewBadge } from '../../components/topbar.js';
import { isReviewComplete } from '../../../../shared/records/review.js';
import { confirmDialog } from '../../components/confirm.js';
import { renderTabbedCodeBlock, bindCodeCopy } from '../../components/codeblock.js';
import { md } from '../../utils/markdown.js';
import { mountDirectory } from '../../components/directory.js';
import { LIST_QUEUE_KEY, problemNavigation } from '../home/problem-list.js';
import { problems } from '../../../../problems/index.js';
import { loadPySolutions } from '../../../../problems/py-solutions/index.js';
import {
  sessionKey,
  syncRecords,
  getDraft,
  clearDraft,
  stageDraft,
  flushDrafts,
  recordLearningAttempt,
  recordSampleRun,
  addMistake,
  removeMistake,
  isMistake,
  getLangPref,
  getListFilters,
  getListView,
  setLangPref,
  DEFAULT_EDITOR_HEIGHT,
  getEditorHeight,
  setEditorHeight as saveEditorHeight,
  getAssistState,
  setAssistState,
  clearAssistState,
  getCustomInput,
  saveCustomInput,
  recordProblemReview,
  getLearningState,
} from '../../services/account.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };
const TARGET_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>';

function referenceLang(lang) {
  if (lang === 'typescript') return 'javascript';
  return ['javascript', 'cpp'].includes(lang) ? lang : 'python';
}

const CLOCK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const BUG_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 2 1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4"/></svg>';
const CHEVRON_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const ARROW_LEFT_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
const EXT_LINK_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';
const STAR_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
const STAR_FILLED_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
const RESET_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
const PLAY_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
const SUBMIT_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const SHIELD_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="M9 12h6"/></svg>';

const JUDGE_MODE_KEY = 'hot100_judge_mode_v1';
function getJudgeMode() {
  try {
    return localStorage.getItem(JUDGE_MODE_KEY) === 'exam' ? 'exam' : 'practice';
  } catch {
    return 'practice';
  }
}
function setJudgeModePref(mode) {
  try {
    localStorage.setItem(JUDGE_MODE_KEY, mode === 'exam' ? 'exam' : 'practice');
  } catch {}
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function relativeTime(ts) {
  const diff = Math.max(0, Date.now() - Number(ts || 0));
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return '刚刚';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} 分钟前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} 小时前`;
  const day = Math.floor(hour / 24);
  if (day < 30) return `${day} 天前`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month} 个月前`;
  return `${Math.floor(day / 365)} 年前`;
}

export function renderProblem(container, problem) {
  container.classList.add('app-wide');
  const savedAssist = getAssistState(problem.id);
  const preferred = getLangPref();
  const initialLang = Object.hasOwn(LANG_LABEL, preferred) ? preferred : 'python';
  const modeKey = sessionKey('hot100_code_mode_v1');
  let initialMode = 'core';
  try {
    if (sessionStorage.getItem(modeKey) === 'acm') initialMode = 'acm';
  } catch {}
  const state = {
    mode: initialMode,
    lang: initialLang,
    tab: 'desc',
    consoleTab: 'result', // result | input | history | debug
    consoleCollapsed: false,
    judgeMode: getJudgeMode(), // practice | exam
    solLang: referenceLang(initialLang),
    solMode: initialMode,
    solCollapseOpen: false,
    mobileTab: 'problem',
    revealed: savedAssist.revealed,
    hintLevel: savedAssist.hintLevel,
    assisted: savedAssist.assisted,
    approachIdx: -1,
    running: false,
  };
  let pySolData = undefined; // undefined=未加载, null=无数据, object=已加载
  let pySolLoading = false;
  let guideHtml = '';
  let lastSubmission = null; // { verdict, snapshot, reviewDone }
  let lastCustomRun = null;  // { res, snapshot, input, expected, elapsedMs }
  let editor = null;
  let draftTarget;
  let draftTimer = null;
  let replacingDraft = false;
  let syntaxTimer = null;
  let customInputTimer = null;
  let disposed = false;
  let runToken = 0;
  let customToken = 0;
  let debugToken = 0;
  let syntaxToken = 0;
  const routeAtMount = location.hash;

  container.innerHTML = `
    ${topbarHtml('list')}
    <div class="page-shell">
    <div class="problem-storage-warning" id="storage-warning" role="alert" aria-live="assertive" hidden></div>
    <div class="phead">
      <button type="button" class="btn small ghost dir-tab" aria-label="打开题目目录" aria-expanded="false" aria-controls="dir-panel">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/></svg>目录
      </button>
      <nav class="pnav" id="pnav" aria-label="切换题目"></nav>
      <h1>${problem.id}. ${escapeHtml(problem.title)}</h1>
      <span class="diff ${problem.difficulty}">${DIFF_LABEL[problem.difficulty]}</span>
      <div class="head-tags">
        ${problem.tags
          .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
          .join('')}
        <span class="tag limit-tag" title="单组时间限制 5 秒 · 沙箱内存限制 640 MiB">5s · 640M</span>
        ${rankedProblemIds.has(problem.id) ? `<a class="lc-link" href="https://leetcode.cn/problems/${encodeURIComponent(problem.slug)}/" target="_blank" rel="noopener noreferrer" title="在力扣官网查看本题（新标签页打开）"><span>力扣原题</span>${EXT_LINK_SVG}</a>` : ''}
      </div>
      <div class="spacer"></div>
      <div class="seg" id="mode-seg" role="group" aria-label="代码模式">
        <button type="button" data-mode="core" class="active">核心代码</button>
        <button type="button" data-mode="acm">ACM</button>
      </div>
      <select id="lang-seg" aria-label="编程语言">
        ${Object.entries(LANG_LABEL).map(([id, label]) =>
          `<option value="${id}">${label}</option>`).join('')}
      </select>
    </div>
    <div class="mobile-work-tabs" id="mobile-work-tabs" role="tablist" aria-label="做题区域">
      <button type="button" role="tab" id="mobile-tab-problem" data-mobile-tab="problem" aria-controls="problem-pane">题目</button>
      <button type="button" role="tab" id="mobile-tab-code" data-mobile-tab="code" aria-controls="code-pane">代码</button>
      <button type="button" role="tab" id="mobile-tab-result" data-mobile-tab="result" aria-controls="result-pane">结果</button>
    </div>
    <div class="pmain" id="pmain">
      <section class="panel problem-pane" id="problem-pane" role="tabpanel" aria-labelledby="mobile-tab-problem">
        <div class="panel-tabs" role="tablist" aria-label="题目内容">
          <button type="button" role="tab" id="content-tab-desc" aria-controls="panel-body" data-tab="desc" class="active">题目描述</button>
          <button type="button" role="tab" id="content-tab-solution" aria-controls="panel-body" data-tab="solution">题解</button>
          <button type="button" role="tab" id="content-tab-summary" aria-controls="panel-body" data-tab="summary">总结</button>
        </div>
        <div class="panel-body" id="panel-body" role="tabpanel" aria-labelledby="content-tab-desc" tabindex="0"></div>
      </section>
      <div class="split-gutter" id="split-gutter" role="separator" aria-orientation="vertical" aria-label="调整左右分栏宽度" aria-valuemin="30" aria-valuemax="68" aria-valuenow="46" title="拖拽或按左右键调整宽度，双击重置" tabindex="0"></div>
      <div class="work">
        <section class="code-pane" id="code-pane" role="tabpanel" aria-labelledby="mobile-tab-code">
          <div class="editor-wrap">
            <div class="editor-toolbar">
              <div class="judge-mode-bar" id="judge-mode-bar">
                <div class="judge-mode-seg" id="judge-mode-seg" role="group" aria-label="判题显示模式">
                  <button type="button" data-judge-mode="practice" title="显示未通过用例，方便排查错误" class="${state.judgeMode === 'practice' ? 'active' : ''}" aria-pressed="${state.judgeMode === 'practice'}">练习模式</button>
                  <button type="button" data-judge-mode="exam" title="隐藏未通过用例详情，模拟真实机考" class="${state.judgeMode === 'exam' ? 'active' : ''}" aria-pressed="${state.judgeMode === 'exam'}">考试模式</button>
                </div>
              </div>
              <button type="button" class="btn small ghost" id="legacy-input" hidden title="保留代码并改用 Node.js 标准输入，需要自行读取数据">旧版 input · 切换</button>
              <div class="toolbar-right">
                <button type="button" class="timer-pill tabular" id="timer-toggle" title="点击开始 / 暂停计时" aria-label="00:00 开始计时" aria-pressed="false">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3M10 2h4"/></svg>
                  <span id="timer-display">00:00</span>
                </button>
                <button type="button" class="btn small ghost icon-btn" id="timer-reset" title="重置计时" aria-label="重置计时" hidden>${RESET_SVG}</button>
                <button type="button" class="btn small ghost" id="mistake-btn" title="加入或移出错题集"></button>
                <button type="button" class="btn small ghost" id="reset-btn" aria-label="重置代码" title="重置为初始模板">${RESET_SVG}<span>重置</span></button>
              </div>
            </div>
            <div class="editor-host" id="editor-host" aria-label="代码编辑器"></div>
          </div>
        </section>

        <div class="editor-resize" id="editor-resize" role="separator" tabindex="0" aria-label="调整代码和结果区域高度" aria-orientation="horizontal" aria-valuemin="200" title="拖拽或按上下键调整高度，双击恢复默认"></div>
        <section class="result-pane" id="result-pane" role="tabpanel" aria-labelledby="mobile-tab-result" tabindex="-1">
          <div class="console-panel" id="console-panel">
            <button type="button" class="console-collapse-btn" id="console-collapse-btn" aria-expanded="true" aria-label="收起或展开控制台" title="收起 / 展开控制台">
              ${CHEVRON_SVG}
            </button>
            <div class="console-head">
              <div class="console-tabs" id="console-tabs" role="tablist" aria-label="运行控制台">
                <button type="button" role="tab" id="console-tab-result" data-console-tab="result" aria-controls="console-pane-result" class="active" aria-selected="true">执行结果</button>
                <button type="button" role="tab" id="console-tab-input" data-console-tab="input" aria-controls="console-pane-input" aria-selected="false">自测输入</button>
                <button type="button" role="tab" id="console-tab-history" data-console-tab="history" aria-controls="console-pane-history" aria-selected="false">提交记录</button>
                <button type="button" role="tab" id="console-tab-debug" data-console-tab="debug" aria-controls="console-pane-debug" aria-selected="false">调试器</button>
              </div>
              <div class="console-actions">
                <span class="run-status" id="run-status" role="status" aria-live="polite"></span>
                <button type="button" class="console-icon-btn" id="debug-btn" title="Python 断点单步调试（点击行号左侧可打断点）" aria-label="Python 单步调试">${BUG_SVG}</button>
                <button type="button" class="btn small" id="custom-run">${PLAY_SVG}<span>自测运行</span></button>
                <button type="button" class="btn small submit-btn" id="run-btn" title="${modKey} + Enter">${SUBMIT_SVG}<span>保存并提交</span></button>
              </div>
            </div>
            <div class="console-body" id="console-body">
              <div class="console-pane" id="console-pane-result" role="tabpanel" aria-labelledby="console-tab-result">
                <div class="console-empty" id="result-empty" role="status">
                  自测运行一个用例，提交检查全部用例。<kbd>${modKey}</kbd> + <kbd>Enter</kbd> 提交
                </div>
                <div class="console-results" id="results" aria-live="polite" hidden>
                  <div id="result-stale" class="mode-note" hidden>代码已修改，以下结果对应上次运行的代码。</div>
                  <div class="verdict-banner" id="results-head"></div>
                  <div class="results-body" id="results-body"></div>
                </div>
              </div>

              <div class="console-pane" id="console-pane-input" role="tabpanel" aria-labelledby="console-tab-input" hidden>
                <div class="console-input-bar">
                  <span class="console-input-hint" id="custom-input-hint">标准输入 / 函数参数</span>
                  <div class="console-input-tools">
                    <button type="button" class="btn small ghost" id="custom-restore" hidden>恢复输入</button>
                    <button type="button" class="btn small ghost" id="custom-sample">填入样例</button>
                  </div>
                </div>
                <textarea id="custom-input" rows="3" spellcheck="false" aria-label="自测输入"></textarea>
                <div id="custom-expected-wrap" hidden>
                  <label class="console-field-label" for="custom-expected">期望输出（可选）</label>
                  <textarea id="custom-expected" rows="2" spellcheck="false"></textarea>
                  <label class="custom-ws-toggle"><input type="checkbox" id="custom-ws-toggle"> 显示空格、制表符和换行</label>
                </div>
              </div>

              <div class="console-pane" id="console-pane-history" role="tabpanel" aria-labelledby="console-tab-history" hidden>
                <div id="console-history-list"></div>
              </div>

              <div class="console-pane" id="console-pane-debug" role="tabpanel" aria-labelledby="console-tab-debug" hidden>
                <div class="console-empty" id="debug-empty">点击代码行号左侧设置断点，再点击右上角调试图标启动 Python 单步调试。</div>
                <div class="debug-panel-inner" id="debug-panel" aria-label="Python 单步调试" hidden>
                  <div class="debug-head">
                    <span class="debug-step tabular" id="debug-step">步 0/0</span>
                    <div class="debug-controls">
                      <button type="button" class="btn small" id="dbg-continue">继续</button>
                      <button type="button" class="btn small" id="dbg-prev">上一步</button>
                      <button type="button" class="btn small primary" id="dbg-next">下一步</button>
                      <button type="button" class="btn small ghost" id="dbg-stop">停止</button>
                    </div>
                  </div>
                  <div class="debug-body" id="debug-body"></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
    </div>
  `;

  const unbindTopbar = bindTopbar(container);
  const $ = (sel) => container.querySelector(sel);
  const panelBody = $('#panel-body');
  const runBtn = $('#run-btn');
  const runStatus = $('#run-status');
  const resultsEl = $('#results');
  const resultsHead = $('#results-head');
  const resultsBody = $('#results-body');
  const resultEmpty = $('#result-empty');
  const storageWarning = $('#storage-warning');
  const consolePanel = $('#console-panel');
  const consoleBody = $('#console-body');
  const resultStale = $('#result-stale');

  function updateResultContext(code = editor?.getValue()) {
    const snapshot = lastSubmission?.snapshot ?? lastCustomRun?.snapshot;
    const current = !snapshot || snapshot.code === code;
    if (resultStale.hidden !== current) resultStale.hidden = current;
    return current;
  }
  const consoleCollapseBtn = $('#console-collapse-btn');

  function validRoute(token, currentToken) {
    return !disposed && location.hash === routeAtMount && token === currentToken;
  }

  function reportStorage(result, action = '保存') {
    if (result && result.ok) return true;
    const detail = result?.error?.message || '浏览器存储不可用';
    storageWarning.hidden = false;
    storageWarning.textContent = `${action}失败：${detail}。请复制代码到安全位置后再离开页面。`;
    return false;
  }

  // ---------- 控制台 Tab 与折叠 ----------

  function setConsoleCollapsed(collapsed) {
    state.consoleCollapsed = Boolean(collapsed);
    consolePanel.classList.toggle('collapsed', state.consoleCollapsed);
    consoleCollapseBtn.setAttribute('aria-expanded', String(!state.consoleCollapsed));
    consoleBody.hidden = state.consoleCollapsed;
    $('.work').classList.toggle('console-closed', state.consoleCollapsed);
    $('#editor-resize').tabIndex = state.consoleCollapsed ? -1 : 0;
    if (!state.consoleCollapsed) sizeWorkspace();
  }

  function setConsoleTab(tab, { expand = true } = {}) {
    state.consoleTab = tab;
    if (expand && state.consoleCollapsed) setConsoleCollapsed(false);
    container.querySelectorAll('[data-console-tab]').forEach((btn) => {
      const selected = btn.dataset.consoleTab === tab;
      btn.tabIndex = selected ? 0 : -1;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });
    for (const name of ['result', 'input', 'history', 'debug']) {
      $(`#console-pane-${name}`).hidden = name !== tab;
    }
    if (tab === 'history') renderProblemHistory();
    consoleBody.scrollTop = 0;
  }

  consoleCollapseBtn.addEventListener('click', () => {
    setConsoleCollapsed(!state.consoleCollapsed);
  });

  $('#console-tabs').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-console-tab]');
    if (!btn) return;
    setConsoleTab(btn.dataset.consoleTab, { expand: true });
  });

  $('#console-tabs').addEventListener('keydown', event => {
    const buttons = [...container.querySelectorAll('[data-console-tab]:not([hidden])')];
    const target = tabDestination(buttons, event);
    if (!target) return;
    setConsoleTab(target.dataset.consoleTab);
    target.focus({ preventScroll: true });
  });

  function setJudgeMode(mode) {
    const nextMode = mode === 'exam' ? 'exam' : 'practice';
    if (state.judgeMode === nextMode) return;
    state.judgeMode = nextMode;
    setJudgeModePref(nextMode);
    if (nextMode === 'exam') {
      // 练习时临时载入的判题数据不能残留在考试输入栏或自测结果里。
      if (previewingCase) restoreCustomInput();
      if (lastCustomRun?.snapshot.fromCase ||
          (lastCustomRun?.res.expected !== undefined && lastCustomRun.input !== sampleInput())) {
        lastCustomRun = null;
        resultsEl.hidden = true;
        resultEmpty.hidden = false;
      }
    }
    container.querySelectorAll('[data-judge-mode]').forEach((btn) => {
      const active = btn.dataset.judgeMode === nextMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (lastSubmission?.verdict.status === 'fail' && !resultsEl.hidden) {
      renderVerdict(lastSubmission.verdict, lastSubmission.snapshot, { focus: false });
    }
    const transfer = $('#case-to-input');
    if (transfer) transfer.hidden = nextMode === 'exam';
  }

  $('#judge-mode-seg').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-judge-mode]');
    if (btn) setJudgeMode(btn.dataset.judgeMode);
  });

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
      .map((entry) => {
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

  // ---------- 代码与草稿 ----------

  function legacyInput() {
    return draftTarget === 'acm' && isNodeLanguage(state.lang);
  }

  function initialCode(reset = false) {
    const { target, code } = editorDraft(problem, state.mode, state.lang, reset ? () => null : getDraft);
    draftTarget = target;
    $('#legacy-input').hidden = !legacyInput();
    return code;
  }

  function stageCurrentDraft(code = editor?.getValue()) {
    if (code === undefined) return true;
    return reportStorage(stageDraft(problem.id, draftTarget, state.lang, code), '暂存草稿');
  }

  function flushDraft() {
    clearTimeout(draftTimer);
    draftTimer = null;
    // 输入事件已暂存实际修改。离开页面时不能用旧标签页的编辑器内容覆盖已同步的草稿。
    return reportStorage(flushDrafts(), '保存草稿');
  }

  function loadEditorDraft(code) {
    replacingDraft = true;
    try {
      editor.setLanguage(state.lang, legacyInput());
      editor.setValue(code);
    } finally {
      replacingDraft = false;
    }
  }

  function cancelSyntaxCheck() {
    syntaxToken += 1;
    clearTimeout(syntaxTimer);
    syntaxTimer = null;
  }

  function invalidateAsync({ clearResults = true } = {}) {
    runToken += 1;
    customToken += 1;
    cancelSyntaxCheck();
    state.running = false;
    runBtn.disabled = false;
    $('#custom-run').disabled = false;
    runStatus.textContent = '';
    if (clearResults) {
      lastSubmission = null;
      lastCustomRun = null;
      resultsEl.hidden = true;
      resultEmpty.hidden = false;
    }
    editor?.clearError();
    stopDebug();
  }

  // ---------- Python 断点单步调试 ----------
  const debugBtn = $('#debug-btn');
  const debugPanel = $('#debug-panel');
  const debugEmpty = $('#debug-empty');
  const debugStepEl = $('#debug-step');
  const debugBodyEl = $('#debug-body');
  let dbgTrace = null;
  let dbgIdx = 0;

  function stopDebug() {
    debugToken += 1;
    if (debugBtn.disabled) runStatus.textContent = '';
    debugBtn.disabled = false;
    dbgTrace = null;
    dbgIdx = 0;
    debugPanel.hidden = true;
    debugEmpty.hidden = false;
    editor?.clearDebugLine?.();
  }

  function renderDebugStep() {
    if (!dbgTrace || !dbgTrace.steps.length) return;
    const step = dbgTrace.steps[dbgIdx];
    const prevLocals = dbgIdx > 0 ? dbgTrace.steps[dbgIdx - 1].locals : {};
    editor?.setDebugLine?.(step.line);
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
    const stackHtml = step.stack && step.stack.length > 0
      ? `<div class="debug-meta">调用栈：<code>${step.stack.map((f, idx) => idx === step.stack.length - 1 ? `<strong>${escapeHtml(f)}</strong>` : escapeHtml(f)).join(' → ')}</code></div>`
      : '';
    const outHtml = step.stdout
      ? `<div class="debug-meta">输出：<pre class="stdout" style="margin-top:4px">${escapeHtml(step.stdout)}</pre></div>`
      : '';
    const endHtml = dbgIdx === total - 1
      ? (dbgTrace.error
          ? `<div class="debug-meta has-fail">运行异常：${escapeHtml(dbgTrace.error)}</div>`
          : dbgTrace.result !== null && dbgTrace.result !== undefined
            ? `<div class="debug-meta all-pass">返回值：<code>${escapeHtml(dbgTrace.result)}</code></div>`
            : '')
      : '';
    debugBodyEl.innerHTML = stackHtml + varsHtml + outHtml + endHtml;
  }

  async function startDebug() {
    if (state.lang !== 'python' || !editor || state.running || debugBtn.disabled || $('#custom-run').disabled) return;
    cancelSyntaxCheck();
    flushDraft();
    stopDebug();
    const token = ++debugToken;
    setConsoleTab('debug', { expand: true });
    if (mobileMedia.matches) showMobileTab('result');
    debugBtn.disabled = true;
    runStatus.textContent = '正在采集单步轨迹…';
    try {
      const res = await debugPython({
        code: editor.getValue(),
        problem,
        mode: state.mode,
        customInput: $('#custom-input')?.value || '',
        onStatus: (stage) => {
          if (!validRoute(token, debugToken)) return;
          runStatus.textContent = stage === 'loading' ? '正在加载 Python 环境…' : '正在采集单步轨迹…';
        },
      });
      if (!validRoute(token, debugToken)) return;
      debugEmpty.hidden = true;
      debugPanel.hidden = false;
      if (res.compileError) {
        debugStepEl.textContent = '调试出错';
        debugBodyEl.innerHTML = `<div class="has-fail">${escapeHtml(res.compileError)}</div>`;
        if (res.errorLine) editor.setError(res.errorLine, res.compileError);
        return;
      }
      const steps = Array.isArray(res.steps) ? res.steps : [];
      if (!steps.length) {
        debugStepEl.textContent = '无可调试步骤';
        debugBodyEl.innerHTML = '<div class="debug-empty">代码未执行到任何语句。</div>';
        return;
      }
      dbgTrace = res;
      const bps = editor.getBreakpoints ? editor.getBreakpoints() : new Set();
      const firstHit = bps.size ? steps.findIndex((s) => bps.has(s.line)) : -1;
      dbgIdx = firstHit >= 0 ? firstHit : 0;
      renderDebugStep();
    } catch (err) {
      if (!validRoute(token, debugToken)) return;
      debugEmpty.hidden = true;
      debugPanel.hidden = false;
      debugStepEl.textContent = '调试失败';
      debugBodyEl.innerHTML = `<div class="has-fail">${escapeHtml(String(err))}</div>`;
    } finally {
      if (validRoute(token, debugToken)) {
        debugBtn.disabled = false;
        runStatus.textContent = '';
      }
    }
  }

  debugBtn.addEventListener('click', startDebug);
  $('#dbg-stop').addEventListener('click', stopDebug);
  debugBodyEl.addEventListener('click', (e) => {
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
    const bps = editor?.getBreakpoints ? editor.getBreakpoints() : new Set();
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
    if (!isPy && state.consoleTab === 'debug') setConsoleTab('result', { expand: false });
  }

  // ---------- 自测输入 ----------

  function sampleInput() {
    const sample = problemSample(problem, state.mode);
    return sample ? caseInput(problem, state.mode, sample) : '';
  }

  let customMode;
  let customDirty = false;
  let filledExpected;
  let savedCustom;
  let previewingCase = false;

  function syncCustomTest() {
    if (customMode === state.mode) return;
    customMode = state.mode;
    savedCustom = null;
    previewingCase = false;
    const ta = $('#custom-input');
    const core = state.mode === 'core';
    ta.value = getCustomInput(problem.id, state.mode) || sampleInput();
    setExpected(!core && ta.value === sampleInput() ? problemSample(problem, state.mode).output : undefined);
    $('#custom-restore').hidden = true;
    $('#custom-expected-wrap').hidden = core;
    $('#custom-input-hint').textContent = !core ? '标准输入'
      : problem.design ? '操作序列（JSON 格式 [操作列表, 参数列表]）' : '函数参数（JSON 数组格式）';
    ta.placeholder = core ? '如 ' + sampleInput() : '输入测试数据，或点击右上角「填入样例」';
  }

  function flushCustomInput() {
    clearTimeout(customInputTimer);
    if (!customDirty) return;
    if (reportStorage(saveCustomInput(problem.id, state.mode, $('#custom-input').value), '保存自测输入')) customDirty = false;
  }

  function scheduleCustomInputSave() {
    customDirty = true;
    savedCustom = null;
    previewingCase = false;
    $('#custom-restore').hidden = true;
    if (filledExpected !== undefined) setExpected(undefined);
    clearTimeout(customInputTimer);
    customInputTimer = setTimeout(flushCustomInput, 400);
  }

  function visualizeWhitespace(text) {
    const symbols = { ' ': '·', '\t': '⇥', '\n': '⏎' };
    return escapeHtml(text).replace(/[ \t\n]/g, c =>
      `<span class="whitespace">${symbols[c]}</span>` + (c === '\n' ? '\n' : '')
    );
  }

  function whitespaceMismatch(expected, got) {
    return expected !== got && expected.replace(/\s/g, '') === got.replace(/\s/g, '');
  }

  function renderCustomResult({ res, snapshot, input, expected, elapsedMs }, { focus = true } = {}) {
    lastCustomRun = { res, snapshot, input, expected, elapsedMs };
    lastSubmission = null;
    updateResultContext();
    resultEmpty.hidden = true;
    resultsEl.hidden = false;
    resultsHead.className = 'verdict-banner';
    const wsOn = snapshot.mode === 'acm' && $('#custom-ws-toggle').checked;
    const hasExpected = expected !== undefined;
    const passed = !hasExpected || res.error ? undefined : snapshot.mode === 'core'
      ? res.pass : compareAcmOutput(expected, res.output ?? '', problem.numericTolerance ?? null);

    let bannerCls = 'info';
    let bannerTitle = '自测完成';
    if (res.error) {
      bannerCls = 'fail';
      bannerTitle = '自测运行错误' + (res.errorLine ? `（第 ${res.errorLine} 行）` : '');
    } else if (passed === true) {
      bannerCls = 'pass';
      bannerTitle = '自测通过';
    } else if (passed === false) {
      bannerCls = 'fail';
      bannerTitle = '与期望输出不一致';
    }
    const runMsMeta = typeof elapsedMs === 'number'
      ? `<span class="verdict-metric tabular">${CLOCK_SVG} 运行时间 <strong>${elapsedMs}ms</strong></span>`
      : '';
    resultsHead.classList.add(bannerCls);
    resultsHead.innerHTML = `
      <div class="verdict-left">
        <span class="verdict-title">${bannerTitle}</span>
        ${runMsMeta}
      </div>
      <button type="button" class="btn small ghost" id="edit-custom-input-btn">修改自测输入</button>
    `;

    let expectedHtml;
    let gotHtml;
    if (passed === false) {
      const output = res.output ?? '';
      const d = diffPair(expected, output, wsOn || whitespaceMismatch(expected, output));
      expectedHtml = d.expectedHtml;
      gotHtml = d.gotHtml;
    } else if (wsOn) {
      if (hasExpected) expectedHtml = visualizeWhitespace(expected);
      gotHtml = visualizeWhitespace(res.output ?? '');
    }

    const rows = [
      resultValue('自测输入', input),
      hasExpected ? resultValue('预期输出', expected, expectedHtml) : '',
      !res.error || res.output ? resultValue('实际输出', res.output ?? '', gotHtml) : '',
      res.stdout && snapshot.mode === 'core' ? resultValue('控制台', res.stdout) : '',
      res.error ? resultValue('错误信息', res.error) : '',
      hasExpected && snapshot.mode === 'acm' ? whitespaceNote(expected, res.output, passed) : '',
    ].join('');

    resultsBody.innerHTML = `<div class="custom-result-wrap">${rows}</div>`;
    resultsHead.querySelector('#edit-custom-input-btn')?.addEventListener('click', () => {
      setConsoleTab('input', { expand: true });
      $('#custom-input')?.focus();
    });
    bindResultActions({ status: 'sample' });
    if (focus) focusResults();
  }

  function setExpected(value) {
    filledExpected = value;
    $('#custom-expected').value = value ?? '';
  }

  function loadCase(test) {
    if (!test) return;
    flushCustomInput();
    const input = caseInput(problem, state.mode, test);
    const previous = $('#custom-input').value;
    const expected = $('#custom-expected').value;
    if (!savedCustom && !previewingCase && (previous !== sampleInput() || (state.mode === 'acm' && filledExpected === undefined))) {
      savedCustom = { input: previous, expected, filledExpected };
    }
    previewingCase = test !== problemSample(problem, state.mode);
    $('#custom-restore').hidden = !savedCustom ||
      (savedCustom.input === input && (state.mode !== 'acm' || savedCustom.expected === test.output));
    $('#custom-input').value = input;
    setExpected(state.mode === 'acm' ? test.output : undefined);
    setConsoleTab('input');
    $('#custom-input').focus({ preventScroll: true });
  }

  async function runCustomTest() {
    if ($('#custom-run').disabled || state.running || !editor) return;
    stopDebug();
    cancelSyntaxCheck();
    flushDraft();
    flushCustomInput();
    const input = $('#custom-input').value;
    const expected = state.mode === 'acm' ? ($('#custom-expected').value || filledExpected) : undefined;
    const snapshot = Object.freeze({ code: editor.getValue(), problem, mode: state.mode, lang: state.lang,
      nodeStdio: !legacyInput(), fromCase: previewingCase });
    if (snapshot.mode === 'core' && !input.trim()) {
      renderCustomResult({ res: { error: '请填写函数参数（JSON 数组格式）' }, snapshot, input, expected, elapsedMs: null });
      return;
    }
    const token = ++customToken;
    $('#custom-run').disabled = true;
    runBtn.disabled = true;
    runStatus.textContent = '自测运行中…';
    const t0 = performance.now();
    try {
      const res = await runCustom({
        ...snapshot,
        input,
        exam: state.judgeMode === 'exam',
        onStatus: (stage) => {
          if (!validRoute(token, customToken)) return;
          const msg = stage === 'loading' ? '加载 Python 环境中…' : stage === 'compiling' ? `${compilerLocation}编译运行中…` : '运行中…';
          runStatus.textContent = msg;
        },
      });
      if (!validRoute(token, customToken)) return;
      if (state.judgeMode === 'exam' && snapshot.fromCase) return;
      if (editor?.getValue() === snapshot.code) {
        if (res.errorLine) editor.setError(res.errorLine, res.error);
        else editor.clearError();
      }
      const elapsedMs = typeof res.timeMs === 'number' ? res.timeMs : Math.max(1, Math.round(performance.now() - t0));
      const known = state.judgeMode === 'exam' && input !== sampleInput() ? undefined : res.expected;
      renderCustomResult({ res, snapshot, input, expected: expected ?? known, elapsedMs });
      reportStorage(recordSampleRun(problem.id, snapshot.mode, { lang: snapshot.lang }), '保存运行记录');
      if (state.consoleTab === 'history') renderProblemHistory();
      syncRecords().catch(() => {});
    } catch (err) {
      if (!validRoute(token, customToken)) return;
      renderCustomResult({ res: { error: String(err) }, snapshot, input, expected, elapsedMs: null });
    } finally {
      if (validRoute(token, customToken)) {
        $('#custom-run').disabled = false;
        runBtn.disabled = false;
        runStatus.textContent = '';
      }
    }
  }

  $('#custom-run').addEventListener('click', runCustomTest);
  $('#custom-input').addEventListener('input', scheduleCustomInputSave);
  $('#custom-ws-toggle').addEventListener('change', () => {
    if (lastCustomRun && !resultsEl.hidden) renderCustomResult(lastCustomRun, { focus: false });
  });
  $('#custom-expected').addEventListener('input', () => { filledExpected = undefined; });
  $('#custom-sample').addEventListener('click', () => loadCase(problemSample(problem, state.mode)));
  function restoreCustomInput() {
    if (!savedCustom) {
      customMode = undefined;
      syncCustomTest();
      return;
    }
    $('#custom-input').value = savedCustom.input;
    $('#custom-expected').value = savedCustom.expected;
    filledExpected = savedCustom.filledExpected;
    savedCustom = null;
    previewingCase = false;
    $('#custom-restore').hidden = true;
  }
  $('#custom-restore').addEventListener('click', () => {
    restoreCustomInput();
    $('#custom-input').focus({ preventScroll: true });
  });

  // ---------- 左侧：题目描述 / 提示 / 题解 / 总结 ----------
  let summaryEditor;

  function ensureSolutions() {
    if (pySolData !== undefined || pySolLoading) return;
    pySolLoading = true;
    Promise.all([loadPySolutions(problem.id).catch(() => null), loadSolutionGuide(problem).catch(() => '')])
      .then(([data, guide]) => {
        if (disposed) return;
        guideHtml = guide;
        pySolData = data || null;
        if (pySolData && Array.isArray(pySolData.approaches) && pySolData.approaches.length) {
          const optIdx = pySolData.approaches.findIndex((a) => a.optimal);
          state.approachIdx = optIdx >= 0 ? optIdx : 0;
        }
        pySolLoading = false;
        if (state.tab === 'solution' && state.revealed) renderPanel();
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

  function persistAssist() {
    reportStorage(
      setAssistState(problem.id, {
        assisted: state.assisted,
        hintLevel: state.hintLevel,
        revealed: state.revealed,
      }),
      '保存提示状态'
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
    container.querySelectorAll('.panel-tabs button').forEach((button) => {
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
    if (state.tab === 'desc') {
      const hints = Array.isArray(problem.hints) ? problem.hints.slice(0, 4) : [];
      const anchor = hints.length
        ? `<a class="hint-anchor" href="#progressive-hints" id="hint-anchor">没思路？本题有 ${hints.length} 条逐级提示 →</a>`
        : '';
      const description = state.mode === 'acm' ? problem.description : problem.description.split(/^### ACM 模式输入输出格式\s*$/m, 1)[0];
      panelBody.innerHTML = `<div class="desc">${anchor}${md(description)}</div>${assistanceHtml()}`;
      placeTags();
      panelBody.querySelectorAll('.desc h3').forEach((h) => {
        if (h.textContent.trim() === '提示') h.textContent = '数据范围';
      });
      $('#hint-anchor')?.addEventListener('click', (event) => {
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
        ensureSolutions();
        renderPanel();
        panelBody.focus();
      });
      bindAssistanceActions();
      return;
    }
    ensureSolutions();
    panelBody.innerHTML = `${solutionHtml()}${assistanceHtml()}`;
    bindAssistanceActions();
    panelBody.querySelectorAll('.sol-compare-row').forEach((row) => {
      const selectRow = () => {
        const idx = Number(row.dataset.approachIdx);
        if (Number.isFinite(idx) && (idx !== state.approachIdx || state.solLang !== 'python' || state.solMode !== 'core')) {
          state.approachIdx = idx;
          state.solLang = 'python';
          state.solMode = 'core';
          renderPanel();
        }
      };
      row.addEventListener('click', selectRow);
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectRow();
        }
      });
    });
    panelBody.querySelectorAll('[data-code-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.codeTab;
        if (nextLang && nextLang !== state.solLang) {
          state.solLang = nextLang;
          renderPanel();
        }
      });
    });
    panelBody.querySelectorAll('[data-sol-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.solMode;
        if (nextMode && nextMode !== state.solMode) {
          state.solMode = nextMode;
          renderPanel();
        }
      });
    });
    panelBody.querySelector('.sol-collapse-card')?.addEventListener('toggle', (event) => {
      state.solCollapseOpen = Boolean(event.currentTarget.open);
    });
    bindCodeCopy(panelBody, () => disposed);
  }

  let listQueue;
  try { listQueue = JSON.parse(sessionStorage.getItem(sessionKey(LIST_QUEUE_KEY))); } catch {}
  const reviewIds = routeAtMount.endsWith('?review=1') ? readQueue('hot100_review_queue') : null;
  const navigation = problemNavigation(problems, problem.id, getListView(), getListFilters().company, listQueue, reviewIds);
  const problemHref = id => '#/problem/' + id + (navigation.review ? '?review=1' : '');
  const directory = mountDirectory(problem.id, $('.dir-tab'), navigation);

  // ---------- 判题结果 ----------

  function whitespaceNote(expected, got, passed) {
    if (passed !== false || got === undefined || !whitespaceMismatch(expected, got)) return '';
    return '<div class="mode-note">输出的空白字符不同。末尾一个换行不影响判题。⏎ 表示换行，· 表示空格，⇥ 表示制表符。</div>';
  }

  function diffPair(expected, got, showWhitespace = false) {
    if (expected.length > RESULT_TRUNC || got.length > RESULT_TRUNC) return {};
    // 比较含换行符的原始行，先转义文本再着色，避免把标记自身的空格也替换掉。
    const lines = text => text.match(/[^\n]*\n|[^\n]+$/g) || [];
    const eLines = lines(expected);
    const gLines = lines(got);
    const n = Math.max(eLines.length, gLines.length);
    const eOut = [];
    const gOut = [];
    const format = showWhitespace ? visualizeWhitespace : escapeHtml;
    const wrap = (t, cls) => (t === '' ? '' : `<span class="${cls}">${format(t)}</span>`);
    for (let i = 0; i < n; i++) {
      const e = eLines[i] ?? '';
      const g = gLines[i] ?? '';
      if (e === g) {
        eOut.push(format(e));
        gOut.push(format(g));
        continue;
      }
      let p = 0;
      while (p < e.length && p < g.length && e[p] === g[p]) p++;
      let s = 0;
      while (s < e.length - p && s < g.length - p && e[e.length - 1 - s] === g[g.length - 1 - s]) s++;
      eOut.push(format(e.slice(0, p)) + wrap(e.slice(p, e.length - s), 'diff-ok') + format(e.slice(e.length - s)));
      gOut.push(format(g.slice(0, p)) + wrap(g.slice(p, g.length - s), 'diff-bad') + format(g.slice(g.length - s)));
    }
    return { expectedHtml: eOut.join(''), gotHtml: gOut.join('') };
  }

  const RESULT_TRUNC = 400;

  function resultValue(label, value, html) {
    const text = String(value ?? '');
    const rendered = text === '' ? '<span class="empty-value">（空）</span>' : html ?? escapeHtml(text);
    if (text.length <= RESULT_TRUNC) {
      return `<div class="io-row"><span class="io-label">${label}</span><div class="io-box"><pre>${rendered}</pre><button type="button" class="result-copy io-copy" data-copy-result="${escapeHtml(text)}" aria-label="复制${label}">复制</button></div></div>`;
    }
    return `<div class="io-row result-long"><span class="io-label">${label}</span>
      <div class="io-box"><details><summary>${escapeHtml(text.slice(0, RESULT_TRUNC))}\n…（共 ${text.length} 字符，展开全文）</summary><pre>${escapeHtml(text)}</pre></details><button type="button" class="result-copy io-copy" data-copy-result="${escapeHtml(text)}" aria-label="复制${label}全文">复制全文</button></div>
    </div>`;
  }

  // ---------- 复习闭环 ----------

  function readQueue(key) {
    try {
      const raw = sessionStorage.getItem(sessionKey(key));
      const list = raw ? JSON.parse(raw) : null;
      return Array.isArray(list) ? list.map(Number).filter(Number.isFinite) : null;
    } catch {
      return null;
    }
  }

  function reviewProgressText(review) {
    if (!review) return '';
    if (isReviewComplete(review)) return '三轮复习已完成';
    return `复习进度 ${review.stage}/3`;
  }

  function reviewBannerHtml(verdict, assisted) {
    if (lastSubmission?.reviewDone || !isMistake(problem.id)) return '';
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
      lastSubmission.reviewDone = true;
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
      lastSubmission.reviewDone = true;
      $('#review-pass-btn').closest('.review-banner').remove();
    });
    $('#review-fail-btn')?.addEventListener('click', () => {
      const result = recordProblemReview(problem.id, false);
      if (!reportStorage(result, '记录复习')) return;
      afterMark();
    });
  }

  resultsBody.addEventListener('click', async (event) => {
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

  function bindResultActions(verdict) {
    bindReviewBanner();
    if (!['fail', 'compileError', 'timeout'].includes(verdict.status) || $('#write-summary')) return;
    const write = document.createElement('button');
    write.id = 'write-summary';
    write.className = 'btn small';
    write.type = 'button';
    write.textContent = '写总结';
    resultsHead.append(write);
    write.addEventListener('click', () => {
      showMobileTab('problem');
      $('#content-tab-summary').click();
      $('#problem-summary').focus();
    });
  }

  function focusResults() {
    setConsoleTab('result', { expand: true });
    if (mobileMedia.matches) showMobileTab('result');
    consoleBody.scrollTop = 0;
  }

  function renderVerdict(verdict, snapshot, { focus = true } = {}) {
    if (lastSubmission?.verdict !== verdict) lastSubmission = { verdict, snapshot };
    const { lang: runLang, assisted } = snapshot;
    lastCustomRun = null;
    const markEditor = updateResultContext() && focus;
    resultEmpty.hidden = true;
    resultsEl.hidden = false;
    resultsHead.className = 'verdict-banner';
    if (verdict.status === 'unavailable') {
      if (markEditor) editor?.clearError();
      resultsHead.classList.add('warn');
      resultsHead.innerHTML = '<span class="verdict-title">判题环境不可用</span>';
      resultsBody.innerHTML = resultValue('提示', verdict.error);
      if (focus) focusResults();
      return;
    }
    if (verdict.status === 'compileError') {
      resultsHead.classList.add('fail');
      resultsHead.innerHTML = `<span class="verdict-title">编译 / 运行错误${verdict.errorLine ? `（第 ${verdict.errorLine} 行）` : ''}</span>`;
      resultsBody.innerHTML =
        resultValue('错误信息', verdict.error) +
        (verdict.rawError ? `<details class="raw-error-wrap"><summary>原始错误堆栈</summary><pre class="raw-error">${escapeHtml(verdict.rawError)}</pre></details>` : '');
      if (markEditor && editor && verdict.errorLine) editor.setError(verdict.errorLine, verdict.error);
      bindResultActions(verdict);
      if (focus) focusResults();
      return;
    }
    if (markEditor) editor?.clearError();
    if (verdict.status === 'timeout') {
      const message = verdict.loading
        ? 'Python 运行环境加载超时，请检查网络后重试。'
        : runLang === 'python'
          ? '代码执行超时，可能存在死循环。Python 运行环境已自动重置。'
          : '代码执行超时，可能存在死循环。';
      resultsHead.classList.add('fail');
      resultsHead.innerHTML = '<span class="verdict-title">执行超时</span>';
      resultsBody.innerHTML = resultValue('错误信息', message);
      bindResultActions(verdict);
      if (focus) focusResults();
      return;
    }
    const passed = verdict.cases.filter((c) => c.pass).length;
    const total = verdict.cases.length;
    const passPct = total ? Math.round((passed / total) * 100) : 0;
    const isExam = state.judgeMode === 'exam';
    let timeMeta = '';
    if (verdict.status === 'pass') {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        renderTimer();
      }
      if (timerSec > 0) {
        const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
        const s = String(timerSec % 60).padStart(2, '0');
        timeMeta = `<span class="verdict-metric">做题用时 <strong>${m}:${s}</strong></span>`;
      }
    }
    const runMsMeta =
      typeof verdict.totalTimeMs === 'number'
        ? `<span class="verdict-metric tabular">${CLOCK_SVG} 运行时间 <strong>${verdict.totalTimeMs}ms</strong></span>`
        : '';
    const continueLink = next
      ? `<a class="btn small primary result-next" href="${problemHref(next.id)}">${navigation.review ? '下一道错题' : '下一题'} →</a>`
      : navigation.review ? '<a class="btn small result-next" href="#/mistakes">返回错题集</a>' : '';
    const nextLink = verdict.status === 'pass' || navigation.review ? continueLink : '';
    resultsHead.classList.add(verdict.status === 'pass' ? 'pass' : 'fail');
    const firstFail = verdict.cases.find(c => !c.pass);
    const reason = firstFail?.error ? (/超时/.test(firstFail.error) ? '执行超时' : '运行错误') : '答案错误';
    const failHeadline = isExam
      ? `${reason} · 通过 ${passed}/${total} (${passPct}%)`
      : `${reason} (${passed}/${total})`;
    resultsHead.innerHTML = `
      <div class="verdict-left">
        <span class="verdict-title">${verdict.status === 'pass' ? `全部通过 (${total}/${total})` : failHeadline}</span>
        ${runMsMeta}
        ${timeMeta}
      </div>
      ${nextLink}
    `;

    const caseCard = (c) => {
      let expectedHtml;
      let gotHtml;
      if (!c.pass && c.got !== undefined && c.expected !== undefined) {
        const diff = diffPair(c.expected, c.got, state.mode === 'acm' && whitespaceMismatch(c.expected, c.got));
        expectedHtml = diff.expectedHtml;
        gotHtml = diff.gotHtml;
      }
      const errorBadge = c.errorType ? `<span class="error-badge">${escapeHtml(c.errorType)}</span>` : '';
      const rawError = c.rawError
        ? `<details class="raw-error-wrap"><summary>原始错误堆栈</summary><pre class="raw-error">${escapeHtml(c.rawError)}</pre></details>`
        : '';
      const stdout = c.stdout ? resultValue('控制台', c.stdout) : '';
      return `<div class="case ${c.pass ? 'pass' : 'fail'}">
        ${errorBadge}
        ${c.error ? resultValue('错误信息', c.error) : ''}
        ${resultValue('输入', c.input)}
        ${resultValue('预期输出', c.expected, expectedHtml)}
        ${c.got !== undefined ? resultValue('实际输出', c.got, gotHtml) : ''}
        ${state.mode === 'acm' && !c.error ? whitespaceNote(c.expected, c.got, c.pass) : ''}
        ${stdout}
        ${rawError}
      </div>`;
    };

    if (isExam && verdict.status === 'fail') {
      const firstFailNote = firstFail
        ? `第 ${firstFail.index + 1} 组用例未通过${firstFail.errorType ? `（${escapeHtml(firstFail.errorType)}）` : ''}`
        : '';
      const examCard = `
        <div class="exam-hidden-card">
          <div class="exam-hidden-head">
            ${SHIELD_SVG}
            <strong>考试模式已隐藏未通过用例详情</strong>
          </div>
          <p class="exam-hidden-text">共 ${total} 组测试，通过 ${passed} 组（${passPct}%）${firstFailNote ? ` · ${firstFailNote}` : ''}。可切换到「自测输入」自行构造边界数据排查，或切回「练习模式」查看失败用例。</p>
          <div class="exam-hidden-actions">
            <button type="button" class="btn small" id="exam-goto-input">去自测输入排查</button>
            <button type="button" class="btn small ghost" id="exam-switch-practice">切回练习模式查看</button>
          </div>
        </div>`;
      resultsBody.innerHTML = reviewBannerHtml(verdict, assisted) + examCard;
      resultsBody.querySelector('#exam-goto-input')?.addEventListener('click', () => {
        setConsoleTab('input', { expand: true });
        $('#custom-input')?.focus();
      });
      resultsBody.querySelector('#exam-switch-practice')?.addEventListener('click', () => {
        setJudgeMode('practice');
      });
    } else {
      const cases = verdict.cases;
      const buttons = cases.map((c, i) =>
        `<button type="button" role="tab" id="case-tab-${i}" data-case="${i}" title="用例 ${c.index + 1}${typeof c.timeMs === 'number' ? ` · ${c.timeMs} ms` : ''}" class="case-tab ${c.pass ? 'pass' : 'fail'}" aria-controls="case-detail" aria-label="用例 ${c.index + 1} ${c.pass ? '通过' : '未通过'}">${c.pass ? '✓' : '×'} ${c.index + 1}</button>`
      ).join('');
      const review = reviewBannerHtml(verdict, assisted);
      resultsBody.innerHTML = (navigation.review ? review : '') + `
        <div class="case-bar">
          <div class="case-tabs" role="tablist" aria-label="测试用例">${buttons}</div>
          <button type="button" class="btn small ghost" id="case-to-input" title="将当前用例填入自测输入"${isExam ? ' hidden' : ''}>转到自测</button>
        </div>
        <div id="case-detail" role="tabpanel" tabindex="0"></div>` + (navigation.review ? '' : review);
      const tabs = $('.case-tabs');
      const pills = Array.from(tabs.children);
      const detail = $('#case-detail');
      let selected;
      const selectCase = (i, focusTab = false) => {
        if (!cases[i]) return;
        selected = cases[i];
        pills.forEach((button, index) => {
          button.setAttribute('aria-selected', String(index === i));
          button.tabIndex = index === i ? 0 : -1;
        });
        const pill = pills[i];
        if (focusTab) pill.focus({ preventScroll: true });
        const left = pill.offsetLeft - tabs.scrollLeft;
        const right = left + pill.offsetWidth - tabs.clientWidth;
        tabs.scrollLeft += Math.min(0, left) || Math.max(0, right);
        detail.setAttribute('aria-labelledby', pill.id);
        detail.innerHTML = caseCard(selected);
      };
      selectCase(firstFail ? cases.indexOf(firstFail) : 0);
      tabs.addEventListener('click', (e) => {
        const button = e.target.closest('[data-case]');
        if (button) selectCase(Number(button.dataset.case));
      });
      tabs.addEventListener('keydown', (e) => {
        const i = pills.indexOf(e.target);
        if (i < 0) return;
        const count = pills.length;
        const index = { ArrowLeft: (i + count - 1) % count, ArrowRight: (i + 1) % count, Home: 0, End: count - 1 }[e.key];
        if (index === undefined) return;
        e.preventDefault();
        selectCase(index, true);
      });
      $('#case-to-input').addEventListener('click', () => {
        const tests = state.mode === 'acm' ? problem.acmTests : problem.tests;
        loadCase(tests[selected.index]);
      });
    }
    if (markEditor && verdict.status === 'fail' && verdict.errorLine && editor) {
      const failing = verdict.cases.find((c) => !c.pass && c.errorLine);
      editor.setError(verdict.errorLine, failing ? failing.error : '此行出错');
    }
    bindResultActions(verdict);
    if (focus) focusResults();
  }

  async function run() {
    if (state.running || runBtn.disabled || !editor) return;
    stopDebug();
    cancelSyntaxCheck();
    flushDraft();
    const snapshot = Object.freeze({
      code: editor.getValue(),
      problem,
      mode: state.mode,
      lang: state.lang,
      assisted: state.assisted,
      nodeStdio: !legacyInput(),
    });
    const token = ++runToken;
    state.running = true;
    runBtn.disabled = true;
    $('#custom-run').disabled = true;
    runStatus.textContent = '判题中…';
    try {
      const verdict = await judge({
        code: snapshot.code,
        problem: snapshot.problem,
        mode: snapshot.mode,
        lang: snapshot.lang,
        nodeStdio: snapshot.nodeStdio,
        onStatus: (stage) => {
          if (!validRoute(token, runToken)) return;
          runStatus.textContent = stage === 'loading' ? '加载 Python 环境中…' : stage === 'compiling' ? `${compilerLocation}编译运行 ${LANG_LABEL[snapshot.lang] || snapshot.lang}…` : '判题中…';
        },
      });
      if (!validRoute(token, runToken)) return;
      renderVerdict(verdict, snapshot);
      if (verdict.status === 'unavailable') return;
      const outcome = verdict.status === 'pass' ? 'pass' : verdict.status === 'fail' ? 'fail' : 'error';
      reportStorage(recordLearningAttempt(problem.id, snapshot.mode, outcome, { assisted: snapshot.assisted, lang: snapshot.lang }), '保存学习记录');
      updateMistakeBtn();
      if (state.consoleTab === 'history') renderProblemHistory();
      await syncRecords().catch(() => {});
    } catch (err) {
      if (!validRoute(token, runToken)) return;
      renderVerdict({ status: 'compileError', error: String(err), cases: [] }, snapshot);
    } finally {
      if (validRoute(token, runToken)) {
        state.running = false;
        runBtn.disabled = false;
        $('#custom-run').disabled = false;
        runStatus.textContent = '';
      }
    }
  }

  // ---------- 模式 / 语言切换 ----------

  function syncSelectors() {
    container.querySelectorAll('#mode-seg button').forEach((button) => {
      const active = button.dataset.mode === state.mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    $('#lang-seg').value = state.lang;
  }

  function switchTarget() {
    invalidateAsync();
    state.solMode = state.mode;
    state.solLang = referenceLang(state.lang);
    syncSelectors();
    if (editor) loadEditorDraft(initialCode());
    updateHint();
    syncCustomTest();
    renderPanel();
  }

  const mobileMedia = window.matchMedia('(max-width: 900px)');

  function showMobileTab(tab, { focus = false } = {}) {
    state.mobileTab = tab;
    $('.work').dataset.area = tab;
    const mobile = mobileMedia.matches;
    $('#mobile-work-tabs').hidden = !mobile;
    container.querySelectorAll('[data-mobile-tab]').forEach((button) => {
      const selected = button.dataset.mobileTab === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      button.classList.toggle('active', selected);
      if (focus && selected) button.focus();
    });
    const problemPane = $('#problem-pane');
    const codePane = $('#code-pane');
    const resultPane = $('#result-pane');
    problemPane.hidden = mobile && tab !== 'problem';
    codePane.hidden = mobile && tab !== 'code';
    // 手机上「代码」只保留运行按钮，选择「结果」时展示完整控制台。
    resultPane.hidden = mobile && tab === 'problem';
    problemPane.setAttribute('aria-hidden', String(problemPane.hidden));
    codePane.setAttribute('aria-hidden', String(codePane.hidden));
    resultPane.setAttribute('aria-hidden', String(resultPane.hidden));
    if (mobile && tab === 'result' && state.consoleCollapsed) setConsoleCollapsed(false);
    if (!mobile || tab === 'code') requestAnimationFrame(() => editor?.layout?.());
  }

  function adjacentTab(buttons, current, direction) {
    const index = buttons.indexOf(current);
    return buttons[(index + direction + buttons.length) % buttons.length];
  }

  function tabDestination(buttons, event) {
    if (event.altKey || event.ctrlKey || event.metaKey || !buttons.includes(event.target)) return;
    let target;
    if (event.key === 'ArrowRight') target = adjacentTab(buttons, event.target, 1);
    else if (event.key === 'ArrowLeft') target = adjacentTab(buttons, event.target, -1);
    else if (event.key === 'Home') target = buttons[0];
    else if (event.key === 'End') target = buttons.at(-1);
    else return;
    event.preventDefault();
    return target;
  }

  $('#mobile-work-tabs').addEventListener('click', (event) => {
    const tab = event.target.dataset.mobileTab;
    if (tab) showMobileTab(tab);
  });
  $('#mobile-work-tabs').addEventListener('keydown', event => {
    const next = tabDestination([...container.querySelectorAll('[data-mobile-tab]')], event);
    if (next) showMobileTab(next.dataset.mobileTab, { focus: true });
  });
  const onMobileMediaChange = () => showMobileTab(state.mobileTab);
  mobileMedia.addEventListener('change', onMobileMediaChange);

  // ---------- 事件绑定 ----------

  $('#mode-seg').addEventListener('click', (event) => {
    const mode = event.target.dataset.mode;
    if (!mode || mode === state.mode) return;
    flushDraft();
    flushCustomInput();
    state.mode = mode;
    try { sessionStorage.setItem(modeKey, mode); } catch {}
    switchTarget();
  });
  $('#lang-seg').addEventListener('change', (event) => {
    const lang = event.target.value;
    if (!lang || lang === state.lang) return;
    flushDraft();
    flushCustomInput();
    state.lang = lang;
    reportStorage(setLangPref(lang), '保存语言偏好');
    switchTarget();
  });
  const panelScroll = { desc: 0, solution: 0, summary: 0 };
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
    const target = tabDestination(contentTabs, event);
    if (!target) return;
    selectContentTab(target.dataset.tab);
    target.focus({ preventScroll: true });
  });
  $('#legacy-input').addEventListener('click', async () => {
    if (!editor || !legacyInput()) return;
    const ok = await confirmDialog({
      title: '切换为 Node.js 标准输入',
      message: '保留当前代码。切换后不再提供 input 变量，请自行导入 fs 或 readline 并读取输入。',
      confirmText: '切换',
    });
    if (!ok || disposed || !legacyInput() || !flushDraft()) return;
    invalidateAsync();
    draftTarget = NODE_DRAFT;
    $('#legacy-input').hidden = true;
    editor.setLanguage(state.lang);
    if (stageCurrentDraft()) flushDraft();
  });
  $('#reset-btn').addEventListener('click', async () => {
    if (!editor) return;
    const ok = await confirmDialog({
      title: '重置代码',
      message: '确定重置为初始模板代码吗？当前代码草稿将被清除。',
      confirmText: '确认重置',
      danger: true,
    });
    if (!ok || disposed) return;
    invalidateAsync();
    if (!reportStorage(clearDraft(problem.id, draftTarget, state.lang), '清除草稿')) return;
    const code = initialCode(true);
    loadEditorDraft(code);
    // 重置 Node.js 草稿时要保留新版键，防止刷新后重新载入旧版 input 代码。
    if (draftTarget === NODE_DRAFT && stageCurrentDraft(code)) flushDraft();
  });
  runBtn.addEventListener('click', run);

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

  // ---------- 初始化 ----------

  renderPanel();
  updateHint();
  syncCustomTest();
  setConsoleTab(state.consoleTab, { expand: false });
  updateMistakeBtn();
  showMobileTab('problem');
  syncSelectors();
  const cleanupLanguage = enhanceSelect($('#lang-seg'));

  // 上一题 / 下一题
  const { prev, next } = navigation;
  const navItem = (item, direction) => {
    const title = item ? `${direction} · ${item.id}. ${escapeHtml(item.title)}` : direction;
    const arrow = direction === '上一题' ? 'prev' : 'next';
    return item
      ? `<a class="nav-${arrow}" href="${problemHref(item.id)}" aria-label="${title}" title="${title}">${ARROW_LEFT_SVG}</a>`
      : `<span class="nav-${arrow}" aria-hidden="true">${ARROW_LEFT_SVG}</span>`;
  };
  $('#pnav').innerHTML = navItem(prev, '上一题') + navItem(next, '下一题');

  // 两个面板共享可用空间。拖动同一条分隔线，判题结果再长也不会把代码挤出窗口。
  const editorHost = $('#editor-host');
  const resizeEl = $('#editor-resize');
  const work = $('.work');
  const minEditorHeight = 200;
  const minResultHeight = 164;
  // 旧账号导入/备份会写入 400px 默认值。未手调时按当前窗口自动分配。
  const savedHeight = getEditorHeight();
  let preferredHeight = savedHeight === DEFAULT_EDITOR_HEIGHT ? null : savedHeight;
  let resizeStart;
  let previousConsoleHeight;
  try { previousConsoleHeight = Number(localStorage.getItem('hot100_console_height_v1')); } catch {}

  function sizeWorkspace() {
    if (mobileMedia.matches || !work.clientHeight || state.consoleCollapsed) return;
    const room = work.clientHeight - resizeEl.offsetHeight;
    const toolbar = $('.editor-toolbar').offsetHeight + 2;
    const maxEditor = Math.max(minEditorHeight, room - minResultHeight - toolbar);
    const nominal = previousConsoleHeight > 0 ? previousConsoleHeight + 44 : Math.min(360, Math.max(248, room * 0.4));
    const next = Math.round(Math.max(minEditorHeight, Math.min(maxEditor, preferredHeight ?? (room - toolbar - nominal))));
    work.style.setProperty('--console-size', (room - toolbar - next) + 'px');
    resizeEl.setAttribute('aria-valuenow', String(next));
    resizeEl.setAttribute('aria-valuemax', String(maxEditor));
  }

  const workspaceObserver = new ResizeObserver(sizeWorkspace);
  workspaceObserver.observe(work);
  workspaceObserver.observe($('.editor-toolbar'));
  sizeWorkspace();

  function persistEditorHeight() {
    preferredHeight = Math.min(1200, Math.max(minEditorHeight, Number(resizeEl.getAttribute('aria-valuenow'))));
    reportStorage(saveEditorHeight(preferredHeight), '保存编辑器高度');
  }

  resizeEl.addEventListener('pointerdown', event => {
    if (event.button !== 0 || state.consoleCollapsed) return;
    event.preventDefault();
    resizeStart = { pointerId: event.pointerId, y: event.clientY, height: editorHost.offsetHeight };
    resizeEl.setPointerCapture(event.pointerId);
  });
  resizeEl.addEventListener('pointermove', event => {
    if (resizeStart?.pointerId !== event.pointerId) return;
    preferredHeight = resizeStart.height + event.clientY - resizeStart.y;
    sizeWorkspace();
  });
  resizeEl.addEventListener('lostpointercapture', () => {
    if (!resizeStart) return;
    resizeStart = null;
    persistEditorHeight();
  });
  resizeEl.addEventListener('dblclick', () => {
    preferredHeight = null;
    previousConsoleHeight = 0;
    try { localStorage.removeItem('hot100_console_height_v1'); } catch {}
    sizeWorkspace();
    reportStorage(saveEditorHeight(DEFAULT_EDITOR_HEIGHT), '恢复编辑器高度');
  });
  resizeEl.addEventListener('keydown', event => {
    const step = event.shiftKey ? 40 : 12;
    const height = editorHost.offsetHeight;
    if (event.key === 'ArrowUp') preferredHeight = height - step;
    else if (event.key === 'ArrowDown') preferredHeight = height + step;
    else if (event.key === 'Home') preferredHeight = minEditorHeight;
    else if (event.key === 'End') preferredHeight = 1200;
    else return;
    event.preventDefault();
    sizeWorkspace();
    persistEditorHeight();
  });

  if (state.lang === 'python' && !isPythonReady()) {
    const scheduleIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
    scheduleIdle(() => { if (!disposed && state.lang === 'python') prewarmPython(); });
  }

  // 左右分栏拖拽调宽
  const SPLIT_KEY = 'hot100_split_ratio_v1';
  const pmainEl = $('#pmain');
  const splitGutter = $('#split-gutter');
  let splitDrag = null;

  function applySplitRatio(ratio) {
    const clamped = Math.min(68, Math.max(30, Number(ratio) || 46));
    pmainEl.style.setProperty('--split-left', `${clamped}%`);
    splitGutter.setAttribute('aria-valuenow', String(Math.round(clamped)));
    splitGutter.setAttribute('aria-valuetext', `题目宽度 ${Math.round(clamped)}%`);
    return clamped;
  }
  try {
    const savedRatio = Number(localStorage.getItem(SPLIT_KEY));
    if (Number.isFinite(savedRatio) && savedRatio >= 30 && savedRatio <= 68) applySplitRatio(savedRatio);
  } catch {}

  const onSplitDown = (event) => {
    if (mobileMedia.matches || event.button !== 0) return;
    event.preventDefault();
    const rect = pmainEl.getBoundingClientRect();
    splitDrag = { pointerId: event.pointerId, left: rect.left, width: rect.width };
    splitGutter.setPointerCapture(event.pointerId);
    splitGutter.classList.add('dragging');
  };
  const onSplitMove = (event) => {
    if (!splitDrag || event.pointerId !== splitDrag.pointerId) return;
    const pct = ((event.clientX - splitDrag.left) / splitDrag.width) * 100;
    applySplitRatio(pct);
    editor?.layout?.();
  };
  const onSplitEnd = (event) => {
    if (!splitDrag || event.pointerId !== splitDrag.pointerId) return;
    const pct = applySplitRatio(((event.clientX - splitDrag.left) / splitDrag.width) * 100);
    splitDrag = null;
    splitGutter.classList.remove('dragging');
    if (splitGutter.hasPointerCapture(event.pointerId)) splitGutter.releasePointerCapture(event.pointerId);
    try { localStorage.setItem(SPLIT_KEY, String(Math.round(pct))); } catch {}
    editor?.layout?.();
  };
  const onSplitDblClick = () => {
    applySplitRatio(46);
    try { localStorage.removeItem(SPLIT_KEY); } catch {}
    editor?.layout?.();
  };
  splitGutter.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const ratio = Number(splitGutter.getAttribute('aria-valuenow'));
    const step = event.shiftKey ? 5 : 1;
    const next = { ArrowLeft: ratio - step, ArrowRight: ratio + step, Home: 30, End: 68 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const pct = applySplitRatio(next);
    try { localStorage.setItem(SPLIT_KEY, String(pct)); } catch {}
    editor?.layout?.();
  });
  splitGutter.addEventListener('pointerdown', onSplitDown);
  splitGutter.addEventListener('pointermove', onSplitMove);
  splitGutter.addEventListener('pointerup', onSplitEnd);
  splitGutter.addEventListener('pointercancel', onSplitEnd);
  splitGutter.addEventListener('dblclick', onSplitDblClick);

  // 做题计时器
  const timerToggle = $('#timer-toggle');
  const timerDisplay = $('#timer-display');
  const timerReset = $('#timer-reset');
  let timerSec = 0;
  let timerInterval = null;

  function renderTimer() {
    const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
    const s = String(timerSec % 60).padStart(2, '0');
    timerDisplay.textContent = `${m}:${s}`;
    timerToggle.setAttribute('aria-pressed', String(Boolean(timerInterval)));
    timerToggle.setAttribute('aria-label', timerDisplay.textContent + (timerInterval ? ' 暂停计时' : ' 开始计时'));
    timerToggle.classList.toggle('running', Boolean(timerInterval));
    timerReset.hidden = timerSec === 0;
  }
  timerToggle.addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    } else {
      timerInterval = setInterval(() => {
        timerSec += 1;
        renderTimer();
      }, 1000);
    }
    renderTimer();
  });
  timerReset.addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerSec = 0;
    renderTimer();
  });

  // 快捷键
  const onKeydown = (event) => {
    if (event.isComposing || event.target.id === 'problem-summary' || event.target.closest('[role="dialog"], dialog')) return;
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      run();
      return;
    }
    if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const target = event.target;
      const inEditable =
        target.closest('input, textarea, select, [contenteditable="true"]') ||
        target.closest('.monaco-editor') ||
        target.isContentEditable;
      if (inEditable) return;
      const dest = event.key === 'ArrowLeft' ? prev : next;
      if (dest) {
        event.preventDefault();
        location.hash = problemHref(dest.id);
      }
    }
  };
  document.addEventListener('keydown', onKeydown, true);

  const onPageHide = () => {
    flushDraft();
    flushCustomInput();
  };
  window.addEventListener('pagehide', onPageHide);

  createEditor(editorHost, {
    language: state.lang,
    value: initialCode(),
    legacyInput: legacyInput(),
    onChange: (value) => {
      if (replacingDraft || disposed) return;
      if (dbgTrace || debugBtn.disabled || !debugPanel.hidden) stopDebug();
      if (!resultsEl.hidden) updateResultContext(value);
      stageCurrentDraft(value);
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => reportStorage(flushDrafts(), '保存草稿'), 400);
      editor?.clearError();
      const snapshot = Object.freeze({ code: value, lang: state.lang });
      const token = ++syntaxToken;
      clearTimeout(syntaxTimer);
      if (snapshot.lang !== 'python' || !isPythonReady()) return;
      syntaxTimer = setTimeout(async () => {
        const result = await checkPythonSyntax(snapshot.code);
        if (!validRoute(token, syntaxToken) || !editor || state.lang !== snapshot.lang) return;
        if (result && result.ok === false && result.line) editor.setError(result.line, result.error);
        else editor.clearError();
      }, 800);
    },
  }).then((createdEditor) => {
    if (disposed) {
      createdEditor.dispose();
      return;
    }
    editor = createdEditor;
    if (!mobileMedia.matches || state.mobileTab === 'code') editor.layout?.();
  });

  return () => {
    cleanupLanguage();
    unbindTopbar();
    invalidateAsync();
    summaryEditor?.dispose();
    flushDraft();
    directory.dispose();
    flushCustomInput();
    disposed = true;
    document.removeEventListener('keydown', onKeydown, true);
    window.removeEventListener('pagehide', onPageHide);
    compactHeader.removeEventListener('change', placeTags);
    mobileMedia.removeEventListener('change', onMobileMediaChange);
    workspaceObserver.disconnect();
    splitGutter.removeEventListener('pointerdown', onSplitDown);
    splitGutter.removeEventListener('pointermove', onSplitMove);
    splitGutter.removeEventListener('pointerup', onSplitEnd);
    splitGutter.removeEventListener('pointercancel', onSplitEnd);
    splitGutter.removeEventListener('dblclick', onSplitDblClick);
    if (timerInterval) clearInterval(timerInterval);
    clearTimeout(draftTimer);
    clearTimeout(syntaxTimer);
    container.classList.remove('app-wide');
    editor?.dispose();
    editor = null;
  };
}
