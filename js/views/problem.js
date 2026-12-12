// 做题页：题面/题解 + 编辑器 + 底部可折叠控制台（执行结果 / 自测输入 / 提交记录 / 调试器）

import { sessionKey, syncRecords } from '../account.js';
import { officialProblemIds } from '../studyplan.js';
import { compilerLocation, judge, runCustom, debugPython, isPythonReady, prewarmPython, checkPythonSyntax } from '../judge.js';
import { compareAcmOutput } from '../compare.js';
import { createEditor } from '../editor.js';
import { topbarHtml, bindTopbar } from './topbar.js';
import { confirmDialog } from '../components/confirm.js';
import { renderTabbedCodeBlock, bindCodeCopy } from '../components/codeblock.js';
import { md } from '../md.js';
import { mountDirectory } from '../directory.js';
import { problems } from '../../problems/index.js';
import { loadPySolutions } from '../../problems/py-solutions/index.js';
import { articles } from '../../knowledge/index.js';
import {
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
  setLangPref,
  getEditorHeight,
  setEditorHeight as saveEditorHeight,
  updateMistakeDetails,
  getAssistState,
  setAssistState,
  clearAssistState,
  getCustomInput,
  saveCustomInput,
  recordProblemReview,
  getLearningState,
} from '../account.js';

const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };
const LANG_LABEL = { javascript: 'JavaScript', python: 'Python', cpp: 'C++', java: 'Java', go: 'Go', swift: 'Swift' };
const ACM_ONLY_LANGS = new Set(['java', 'go', 'swift']);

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
const TARGET_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>';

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

function defaultAcmTemplate(lang) {
  if (lang === 'java') {
    return `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        // 在这里读取输入并输出结果
        
    }
}
`;
  }
  if (lang === 'go') {
    return `package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	out := bufio.NewWriter(os.Stdout)
	defer out.Flush()
	_, _ = in, out
	// 在这里读取输入并输出结果
	_ = fmt.Fprintln
}
`;
  }
  if (lang === 'swift') {
    return `import Foundation

while let line = readLine() {
    // 在这里读取输入并输出结果
    
}
`;
  }
  return '';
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
  const initialLang = getLangPref();
  const state = {
    mode: ACM_ONLY_LANGS.has(initialLang) ? 'acm' : 'core',
    lang: initialLang,
    tab: 'desc',
    consoleTab: 'result', // result | input | history | debug
    consoleCollapsed: false,
    judgeMode: getJudgeMode(), // practice | exam
    solLang: ['python', 'javascript', 'cpp'].includes(initialLang) ? initialLang : 'python',
    solMode: ACM_ONLY_LANGS.has(initialLang) ? 'acm' : 'core',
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
  let lastSubmission = null; // { verdict, runLang, assisted }
  let lastCustomRun = null;  // { res, snapshot, input, expected, elapsedMs }
  let editor = null;
  let draftTimer = null;
  let syntaxTimer = null;
  let customInputTimer = null;
  let disposed = false;
  let runToken = 0;
  let customToken = 0;
  let syntaxToken = 0;
  const routeAtMount = location.hash;

  // 相关知识：优先匹配显式关联本题的文章，其次按特定技巧标签匹配
  const GENERIC_TAGS = new Set(['数组', '字符串', '数学']);
  const explicitMatches = articles.filter(
    (article) =>
      article.slug !== 'complexity' &&
      Array.isArray(article.relatedProblems) &&
      article.relatedProblems.some((entry) => (typeof entry === 'number' ? entry : entry?.id) === problem.id)
  );
  const relatedArticles = explicitMatches.length
    ? explicitMatches.slice(0, 2)
    : articles
        .filter((article) => article.slug !== 'complexity')
        .map((article) => ({
          article,
          score: problem.tags.filter((tag) => !GENERIC_TAGS.has(tag) && article.tags.includes(tag)).length,
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.article.title.localeCompare(b.article.title, 'zh'))
        .slice(0, 2)
        .map((entry) => entry.article);
  const articleByTag = new Map();
  for (const tag of problem.tags) {
    const match = articles.find((article) => article.tags.includes(tag));
    if (match) articleByTag.set(tag, match.slug);
  }

  container.innerHTML = `
    ${topbarHtml('list')}
    <div class="page-shell">
    <div class="problem-storage-warning" id="storage-warning" role="alert" aria-live="assertive" hidden></div>
    <div class="phead">
      <a class="btn small ghost back-btn" href="#/">${ARROW_LEFT_SVG}<span>题库</span></a>
      <h1>${problem.id}. ${escapeHtml(problem.title)}</h1>
      <div class="head-tags">
        <span class="diff ${problem.difficulty}">${DIFF_LABEL[problem.difficulty]}</span>
        ${problem.tags
          .slice(0, 3)
          .map((t) => `<a class="tag" href="${articleByTag.has(t) ? `#/knowledge/${articleByTag.get(t)}` : '#/knowledge'}" aria-label="查看与 ${escapeHtml(t)} 相关的知识">${escapeHtml(t)}</a>`)
          .join('')}
        <span class="tag limit-tag" title="单组时间限制 5 秒 · 沙箱内存限制 640 MiB">5s · 640M</span>
        ${officialProblemIds.has(problem.id) ? `<a class="lc-link" href="https://leetcode.cn/problems/${encodeURIComponent(problem.slug)}/" target="_blank" rel="noopener noreferrer" title="在力扣官网查看本题（新标签页打开）"><span>力扣原题</span>${EXT_LINK_SVG}</a>` : ''}
      </div>
      <div class="spacer"></div>
      <div class="seg" id="mode-seg" role="group" aria-label="代码模式">
        <button type="button" data-mode="core" class="active">核心代码</button>
        <button type="button" data-mode="acm">ACM</button>
      </div>
      <div class="seg" id="lang-seg" role="group" aria-label="编程语言">
        <button type="button" data-lang="python">Python</button>
        <button type="button" data-lang="javascript">JS</button>
        <button type="button" data-lang="cpp">C++</button>
        <button type="button" data-lang="java" title="Java（仅支持 ACM 模式）">Java</button>
        <button type="button" data-lang="go" title="Go（仅支持 ACM 模式）">Go</button>
        <button type="button" data-lang="swift" title="Swift（仅支持 ACM 模式）">Swift</button>
      </div>
    </div>
    ${
      relatedArticles.length
        ? `<div class="related-knowledge" aria-label="相关知识文章">${relatedArticles
            .map((a) => `<a href="#/knowledge/${a.slug}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg><span>${escapeHtml(a.title)}</span></a>`)
            .join('')}</div>`
        : ''
    }
    <div id="mistake-info-slot"></div>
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
        </div>
        <div class="panel-body" id="panel-body" role="tabpanel" aria-labelledby="content-tab-desc" tabindex="0"></div>
      </section>
      <div class="split-gutter" id="split-gutter" role="separator" aria-orientation="vertical" aria-label="拖拽调整左右分栏宽度" title="拖拽调整左右宽度（双击重置）" tabindex="0"></div>
      <div class="work">
        <section class="code-pane" id="code-pane" role="tabpanel" aria-labelledby="mobile-tab-code">
          <div class="editor-wrap">
            <div class="editor-toolbar">
              <div class="toolbar-right">
                <button type="button" class="timer-pill tabular" id="timer-toggle" title="点击开始 / 暂停计时" aria-label="做题计时器">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3M10 2h4"/></svg>
                  <span id="timer-display">00:00</span>
                </button>
                <button type="button" class="btn small ghost icon-btn" id="timer-reset" title="重置计时" aria-label="重置计时" hidden>${RESET_SVG}</button>
                <button type="button" class="btn small ghost" id="mistake-btn" title="加入或移出错题集"></button>
                <button type="button" class="btn small ghost" id="reset-btn" title="重置为初始模板">${RESET_SVG}<span>重置</span></button>
              </div>
            </div>
            <div class="editor-host" id="editor-host" aria-label="代码编辑器"></div>
            <div class="editor-resize" id="editor-resize" role="separator" tabindex="0" aria-label="调整编辑器高度" aria-orientation="horizontal" aria-valuemin="200" title="拖拽或用方向键调整编辑器高度"></div>
          </div>
        </section>

        <section class="result-pane" id="result-pane" role="tabpanel" aria-labelledby="mobile-tab-result" tabindex="-1">
          <div class="console-panel" id="console-panel">
            <div class="console-resize" id="console-resize" role="separator" tabindex="0" aria-label="调整控制台高度" aria-orientation="horizontal" aria-valuemin="160" title="拖拽或用方向键调整控制台高度"></div>
            <button type="button" class="console-collapse-btn" id="console-collapse-btn" aria-expanded="true" aria-label="收起或展开控制台" title="收起 / 展开控制台">
              ${CHEVRON_SVG}
            </button>
            <div class="console-head">
              <div class="console-tabs" id="console-tabs" role="tablist" aria-label="运行控制台">
                <button type="button" role="tab" id="console-tab-result" data-console-tab="result" class="active" aria-selected="true">执行结果</button>
                <button type="button" role="tab" id="console-tab-input" data-console-tab="input" aria-selected="false">自测输入</button>
                <button type="button" role="tab" id="console-tab-history" data-console-tab="history" aria-selected="false">提交记录</button>
                <button type="button" role="tab" id="console-tab-debug" data-console-tab="debug" aria-selected="false">调试器</button>
              </div>
              <div class="console-actions">
                <span class="run-status" id="run-status" role="status" aria-live="polite"></span>
                <button type="button" class="console-icon-btn" id="debug-btn" title="Python 断点单步调试（点击行号左侧可打断点）" aria-label="Python 单步调试">${BUG_SVG}</button>
                <button type="button" class="btn small" id="custom-run">${PLAY_SVG}<span>自测运行</span></button>
                <button type="button" class="btn small submit-btn" id="run-btn" title="⌘/Ctrl + Enter">${SUBMIT_SVG}<span>保存并提交</span></button>
              </div>
            </div>
            <div class="console-body" id="console-body">
              <div class="console-pane" id="console-pane-result" role="tabpanel" aria-labelledby="console-tab-result">
                <div class="judge-mode-bar" id="judge-mode-bar">
                  <div class="judge-mode-seg" id="judge-mode-seg" role="group" aria-label="判题显示模式">
                    <button type="button" data-judge-mode="practice" class="${state.judgeMode === 'practice' ? 'active' : ''}" aria-pressed="${state.judgeMode === 'practice'}">练习模式</button>
                    <button type="button" data-judge-mode="exam" class="${state.judgeMode === 'exam' ? 'active' : ''}" aria-pressed="${state.judgeMode === 'exam'}">考试模式</button>
                  </div>
                  <span class="judge-mode-desc" id="judge-mode-desc">${state.judgeMode === 'exam' ? '隐藏未通过用例详情，模拟真实机考' : '提示未通过的测试用例，便于代码调试'}</span>
                </div>
                <div class="console-empty" id="result-empty" role="status">
                  点击「自测运行」调试单组输入；点击「保存并提交」或按 <kbd>⌘/Ctrl</kbd>+<kbd>Enter</kbd> 运行全部测试用例。
                </div>
                <div class="console-results" id="results" aria-live="polite" hidden>
                  <div class="verdict-banner" id="results-head"></div>
                  <div class="results-body" id="results-body"></div>
                </div>
              </div>

              <div class="console-pane" id="console-pane-input" role="tabpanel" aria-labelledby="console-tab-input" hidden>
                <div class="console-input-bar">
                  <span class="console-input-hint" id="custom-input-hint">标准输入 / 函数参数</span>
                  <div class="console-input-tools">
                    <span class="run-status" id="custom-status" role="status" aria-live="polite"></span>
                    <button type="button" class="btn small ghost" id="custom-sample">填入样例</button>
                  </div>
                </div>
                <textarea id="custom-input" rows="3" spellcheck="false" aria-label="自测输入"></textarea>
                <div id="custom-expected-wrap" hidden>
                  <label class="console-field-label" for="custom-expected">期望输出（可选，填写后按 ACM 规则比对）</label>
                  <textarea id="custom-expected" rows="2" spellcheck="false"></textarea>
                  <label class="custom-ws-toggle"><input type="checkbox" id="custom-ws-toggle"> 可视化行尾空格（·）与换行（⏎）</label>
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
          <div class="pnav" id="pnav"></div>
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
    $('#console-body').hidden = state.consoleCollapsed;
  }

  function setConsoleTab(tab, { expand = true } = {}) {
    state.consoleTab = tab;
    if (expand && state.consoleCollapsed) setConsoleCollapsed(false);
    container.querySelectorAll('[data-console-tab]').forEach((btn) => {
      const selected = btn.dataset.consoleTab === tab;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });
    for (const name of ['result', 'input', 'history', 'debug']) {
      $(`#console-pane-${name}`).hidden = name !== tab;
    }
    if (tab === 'history') renderProblemHistory();
  }

  consoleCollapseBtn.addEventListener('click', () => {
    setConsoleCollapsed(!state.consoleCollapsed);
  });

  $('#console-tabs').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-console-tab]');
    if (!btn) return;
    setConsoleTab(btn.dataset.consoleTab, { expand: true });
  });

  function setJudgeMode(mode) {
    const nextMode = mode === 'exam' ? 'exam' : 'practice';
    if (state.judgeMode === nextMode) return;
    state.judgeMode = nextMode;
    setJudgeModePref(nextMode);
    container.querySelectorAll('[data-judge-mode]').forEach((btn) => {
      const active = btn.dataset.judgeMode === nextMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const desc = $('#judge-mode-desc');
    if (desc) {
      desc.textContent = nextMode === 'exam' ? '隐藏未通过用例详情，模拟真实机考' : '提示未通过的测试用例，便于代码调试';
    }
    if (lastSubmission && !resultsEl.hidden) {
      renderVerdict(lastSubmission.verdict, lastSubmission.runLang, lastSubmission.assisted, { focus: false });
    }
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
        const modeText = entry.mode === 'acm' ? 'ACM' : '核心代码';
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

  function templateCode() {
    return problem.templates[state.mode]?.[state.lang] ?? defaultAcmTemplate(state.lang);
  }

  function initialCode() {
    const draft = getDraft(problem.id, state.mode, state.lang);
    return draft === null ? templateCode() : draft;
  }

  function stageCurrentDraft(code = editor?.getValue()) {
    if (code === undefined) return true;
    return reportStorage(stageDraft(problem.id, state.mode, state.lang, code), '暂存草稿');
  }

  function flushDraft() {
    clearTimeout(draftTimer);
    draftTimer = null;
    stageCurrentDraft();
    return reportStorage(flushDrafts(), '保存草稿');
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
    $('#custom-status').textContent = '';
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
    if (state.lang !== 'python' || !editor || state.running) return;
    cancelSyntaxCheck();
    flushDraft();
    stopDebug();
    setConsoleTab('debug', { expand: true });
    debugBtn.disabled = true;
    runStatus.textContent = '正在采集单步轨迹…';
    try {
      const res = await debugPython({
        code: editor.getValue(),
        problem,
        mode: state.mode,
        customInput: $('#custom-input')?.value || '',
        onStatus: (stage) => {
          runStatus.textContent = stage === 'loading' ? '正在加载 Python 环境…' : '正在采集单步轨迹…';
        },
      });
      if (disposed) return;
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
      debugEmpty.hidden = true;
      debugPanel.hidden = false;
      debugStepEl.textContent = '调试失败';
      debugBodyEl.innerHTML = `<div class="has-fail">${escapeHtml(String(err))}</div>`;
    } finally {
      if (!disposed) {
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

  function syncCustomTest() {
    const disabled = Boolean(problem.design && state.mode === 'core');
    $('#console-tab-input').hidden = disabled;
    $('#custom-run').hidden = disabled;
    if (disabled && state.consoleTab === 'input') setConsoleTab('result', { expand: false });
    if (disabled) return;
    const ta = $('#custom-input');
    const saved = getCustomInput(problem.id, state.mode);
    if (saved) {
      ta.value = saved;
    } else if (state.mode === 'core') {
      const sample = problem.tests && problem.tests[0];
      ta.value = sample ? JSON.stringify(sample.args) : '';
    } else {
      const sample = problem.acmTests && problem.acmTests[0];
      ta.value = sample ? sample.input : '';
      const expectedTa = $('#custom-expected');
      if (expectedTa && !expectedTa.value && sample?.expected != null) {
        expectedTa.value = sample.expected;
      }
    }
    $('#custom-expected-wrap').hidden = state.mode !== 'acm';
    $('#custom-input-hint').textContent = state.mode === 'core' ? '函数参数（JSON 数组格式）' : '标准输入内容（原样作为 stdin）';
    ta.placeholder =
      state.mode === 'core'
        ? `如 ${problem.argSpec ? '[[1,2,3,4,5]]' : '[[2,7,11,15], 9]'}`
        : '输入测试数据，或点击右上角「填入样例」';
  }

  function scheduleCustomInputSave() {
    clearTimeout(customInputTimer);
    customInputTimer = setTimeout(() => {
      reportStorage(saveCustomInput(problem.id, state.mode, $('#custom-input').value), '保存自测输入');
    }, 400);
  }

  function visualizeWhitespace(text) {
    return escapeHtml(text)
      .replace(/ /g, '<span class="whitespace">·</span>')
      .replace(/\n/g, '<span class="whitespace">⏎</span>\n');
  }

  function diffPairVisual(expected, got) {
    const d = diffPair(expected, got);
    const mark = (html) =>
      html
        .replace(/ /g, '<span class="whitespace">·</span>')
        .replace(/\n/g, '<span class="whitespace">⏎</span>\n')
        .replace(/(^|\n)(?=\n|$)/g, '$1<span class="diff-blank">（空行）</span>');
    return { expectedHtml: mark(d.expectedHtml), gotHtml: mark(d.gotHtml) };
  }

  function renderCustomResult({ res, snapshot, input, expected, elapsedMs }, { focus = true } = {}) {
    lastCustomRun = { res, snapshot, input, expected, elapsedMs };
    lastSubmission = null;
    resultEmpty.hidden = true;
    resultsEl.hidden = false;
    resultsHead.className = 'verdict-banner';
    editor?.clearError();

    const wsOn = $('#custom-ws-toggle').checked;
    const fmt = (text) => (wsOn ? visualizeWhitespace(text) : escapeHtml(text));
    const hasExpected = snapshot.mode === 'acm' && Boolean(expected && expected.trim());
    const acmPass = hasExpected && !res.error ? compareAcmOutput(expected, res.output ?? '', problem.numericTolerance ?? null) : null;

    let bannerCls = 'info';
    let bannerTitle = '自测完成';
    if (res.error) {
      bannerCls = 'fail';
      bannerTitle = '自测运行错误';
    } else if (acmPass === true) {
      bannerCls = 'pass';
      bannerTitle = '自测通过';
    } else if (acmPass === false) {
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
    if (acmPass === false) {
      const d = wsOn ? diffPairVisual(expected, res.output ?? '') : diffPair(expected, res.output ?? '');
      expectedHtml = d.expectedHtml;
      gotHtml = d.gotHtml;
    } else if (wsOn) {
      if (hasExpected) expectedHtml = visualizeWhitespace(expected);
      gotHtml = visualizeWhitespace(res.output ?? '');
    }

    const rows = [
      resultValue('自测输入', input || '（空）'),
      hasExpected ? resultValue('预期输出', expected, expectedHtml) : '',
      !res.error || res.output ? resultValue('实际输出', res.output ?? '', gotHtml) : '',
      res.stdout && snapshot.mode === 'core' ? resultValue('控制台', res.stdout, wsOn ? fmt(res.stdout) : undefined) : '',
      res.error ? resultValue('错误信息', res.error) : '',
      hasExpected ? '<div class="mode-note">ACM 比对规则：忽略行尾空格，空行有意义。</div>' : '',
    ].join('');

    resultsBody.innerHTML = `<div class="custom-result-wrap">${rows}</div>`;
    resultsHead.querySelector('#edit-custom-input-btn')?.addEventListener('click', () => {
      setConsoleTab('input', { expand: true });
      $('#custom-input')?.focus();
    });
    bindResultActions({ status: 'sample' });
    if (focus) focusResults();
  }

  function fillSampleInputIfEmpty() {
    const ta = $('#custom-input');
    if (ta.value.trim()) return;
    if (state.mode === 'core') {
      const sample = problem.tests && problem.tests[0];
      if (sample) ta.value = JSON.stringify(sample.args);
    } else {
      const sample = problem.acmTests && problem.acmTests[0];
      if (sample) {
        ta.value = sample.input;
        const expectedTa = $('#custom-expected');
        if (!expectedTa.value) expectedTa.value = sample.output;
      }
    }
  }

  async function runCustomTest() {
    if ($('#custom-run').disabled || !editor) return;
    cancelSyntaxCheck();
    flushDraft();
    fillSampleInputIfEmpty();
    reportStorage(saveCustomInput(problem.id, state.mode, $('#custom-input').value), '保存自测输入');
    const status = $('#custom-status');
    const input = $('#custom-input').value;
    const expected = state.mode === 'acm' ? $('#custom-expected').value : '';
    const snapshot = Object.freeze({ code: editor.getValue(), problem, mode: state.mode, lang: state.lang });
    if (snapshot.mode === 'core' && !input.trim()) {
      renderCustomResult({ res: { error: '请填写函数参数（JSON 数组格式）' }, snapshot, input, expected, elapsedMs: null });
      return;
    }
    const token = ++customToken;
    $('#custom-run').disabled = true;
    status.textContent = '运行中…';
    runStatus.textContent = '自测运行中…';
    const t0 = performance.now();
    try {
      const res = await runCustom({
        ...snapshot,
        input,
        onStatus: (stage) => {
          if (!validRoute(token, customToken)) return;
          const msg = stage === 'loading' ? '加载 Python 环境中…' : stage === 'compiling' ? `${compilerLocation}编译运行中…` : '运行中…';
          status.textContent = msg;
          runStatus.textContent = msg;
        },
      });
      if (!validRoute(token, customToken)) return;
      const elapsedMs = typeof res.timeMs === 'number' ? res.timeMs : Math.max(1, Math.round(performance.now() - t0));
      renderCustomResult({ res, snapshot, input, expected, elapsedMs });
      reportStorage(recordSampleRun(problem.id, snapshot.mode, { lang: snapshot.lang }), '保存运行记录');
      if (state.consoleTab === 'history') renderProblemHistory();
      syncRecords().catch(() => {});
    } catch (err) {
      if (!validRoute(token, customToken)) return;
      renderCustomResult({ res: { error: String(err) }, snapshot, input, expected, elapsedMs: null });
    } finally {
      if (validRoute(token, customToken)) {
        $('#custom-run').disabled = false;
        status.textContent = '';
        runStatus.textContent = '';
      }
    }
  }

  $('#custom-run').addEventListener('click', runCustomTest);
  $('#custom-input').addEventListener('input', scheduleCustomInputSave);
  $('#custom-ws-toggle').addEventListener('change', () => {
    if (lastCustomRun && !resultsEl.hidden) renderCustomResult(lastCustomRun, { focus: false });
  });
  $('#custom-sample').addEventListener('click', () => {
    const ta = $('#custom-input');
    if (state.mode === 'core') {
      const sample = problem.tests && problem.tests[0];
      ta.value = sample ? JSON.stringify(sample.args) : '';
    } else {
      const sample = problem.acmTests && problem.acmTests[0];
      ta.value = sample ? sample.input : '';
      const expectedTa = $('#custom-expected');
      if (sample && !expectedTa.value) expectedTa.value = sample.output;
    }
    scheduleCustomInputSave();
  });

  // ---------- 左侧：题目描述 / 提示 / 题解 ----------

  function ensurePySolutions() {
    if (pySolData !== undefined || pySolLoading) return;
    pySolLoading = true;
    loadPySolutions(problem.id)
      .then((data) => {
        if (disposed) return;
        pySolData = data || null;
        if (pySolData && Array.isArray(pySolData.approaches) && pySolData.approaches.length) {
          const optIdx = pySolData.approaches.findIndex((a) => a.optimal);
          state.approachIdx = optIdx >= 0 ? optIdx : 0;
        }
        if (state.tab === 'solution' && state.revealed) renderPanel();
      })
      .catch(() => {
        if (disposed) return;
        pySolData = null;
        if (state.tab === 'solution' && state.revealed) renderPanel();
      })
      .finally(() => {
        pySolLoading = false;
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
    const refNote = activeApproach && !activeApproach.optimal && (activeId !== 'python' || mode === 'acm')
      ? '<span class="code-ref-note">最优解参考</span>'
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
            item.optimal ? '<span class="sol-mini-badge opt">最优解</span>' : '',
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
        active.optimal ? '<span class="sol-cx-pill opt">最优解</span>' : '',
        active.meetsRequirement ? '<span class="sol-cx-pill req">满足复杂度要求</span>' : '',
      ].join('');

      return `
        <div class="solution-block sol-sections">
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
        ${pySolLoading ? '<div class="sol-loading-tip">正在加载多解法与复杂度分析…</div>' : ''}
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

  function renderPanel() {
    container.querySelectorAll('.panel-tabs button').forEach((button) => {
      const selected = button.dataset.tab === state.tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    panelBody.setAttribute('aria-labelledby', state.tab === 'desc' ? 'content-tab-desc' : 'content-tab-solution');
    if (state.tab === 'desc') {
      const hints = Array.isArray(problem.hints) ? problem.hints.slice(0, 4) : [];
      const anchor = hints.length
        ? `<a class="hint-anchor" href="#progressive-hints" id="hint-anchor">没思路？本题有 ${hints.length} 条逐级提示 →</a>`
        : '';
      panelBody.innerHTML = `<div class="desc">${anchor}${md(problem.description)}</div>${assistanceHtml()}`;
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
        ensurePySolutions();
        renderPanel();
        panelBody.focus();
      });
      bindAssistanceActions();
      return;
    }
    ensurePySolutions();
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

  const directory = mountDirectory({ kind: 'problems', currentId: problem.id });

  // ---------- 判题结果 ----------

  function diffPair(expected, got) {
    const eLines = String(expected).split('\n');
    const gLines = String(got).split('\n');
    const n = Math.max(eLines.length, gLines.length);
    const eOut = [];
    const gOut = [];
    const wrap = (t, cls) => (t === '' ? '' : `<span class="${cls}">${escapeHtml(t)}</span>`);
    for (let i = 0; i < n; i++) {
      const e = eLines[i];
      const g = gLines[i];
      if (e === undefined) {
        gOut.push(wrap(g, 'diff-bad'));
        eOut.push('');
        continue;
      }
      if (g === undefined) {
        eOut.push(wrap(e, 'diff-ok'));
        gOut.push('');
        continue;
      }
      if (e === g) {
        eOut.push(escapeHtml(e));
        gOut.push(escapeHtml(g));
        continue;
      }
      let p = 0;
      while (p < e.length && p < g.length && e[p] === g[p]) p++;
      let s = 0;
      while (s < e.length - p && s < g.length - p && e[e.length - 1 - s] === g[g.length - 1 - s]) s++;
      eOut.push(escapeHtml(e.slice(0, p)) + wrap(e.slice(p, e.length - s), 'diff-ok') + escapeHtml(e.slice(e.length - s)));
      gOut.push(escapeHtml(g.slice(0, p)) + wrap(g.slice(p, g.length - s), 'diff-bad') + escapeHtml(g.slice(g.length - s)));
    }
    return { expectedHtml: eOut.join('\n'), gotHtml: gOut.join('\n') };
  }

  const RESULT_TRUNC = 400;

  function resultValue(label, value, html) {
    const text = String(value ?? '');
    const rendered = html ?? escapeHtml(text);
    if (text.length <= RESULT_TRUNC) {
      return `<div class="io-row"><span class="io-label">${label}</span><div class="io-box"><pre>${rendered}</pre><button type="button" class="result-copy io-copy" data-copy-result="${escapeHtml(text)}" aria-label="复制${label}">复制</button></div></div>`;
    }
    return `<div class="io-row result-long"><span class="io-label">${label}</span>
      <div class="io-box"><details><summary>${escapeHtml(text.slice(0, RESULT_TRUNC))}\n…（共 ${text.length} 字符，展开全文）</summary><pre>${escapeHtml(text)}</pre></details><button type="button" class="result-copy io-copy" data-copy-result="${escapeHtml(text)}" aria-label="复制${label}全文">复制全文</button></div>
    </div>`;
  }

  function failureReviewHtml() {
    const reasons = ['思路不清', '边界遗漏', '复杂度不符', '语法或 API', '输出格式', '其他'];
    return `<section class="mistake-review" aria-labelledby="mistake-review-title">
      <h3 id="mistake-review-title">记录失败原因</h3>
      <div class="mistake-reasons" role="group" aria-label="失败原因快捷选择">
        ${reasons.map((reason) => `<button type="button" class="btn mistake-reason" data-reason="${reason}" aria-pressed="false">${reason}</button>`).join('')}
      </div>
      <label for="mistake-note">复盘笔记</label>
      <textarea id="mistake-note" rows="3" placeholder="记录错误现象、修正思路或边界条件"></textarea>
      <button type="button" class="btn" id="save-mistake-details">保存复盘</button>
      <span id="mistake-save-status" role="status" aria-live="polite"></span>
    </section>`;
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

  function reviewQueueNext() {
    const queue = readQueue('hot100_review_queue');
    if (!queue) return null;
    const idx = queue.indexOf(problem.id);
    if (idx === -1) return null;
    return { queue, idx, next: queue[idx + 1] };
  }

  function reviewProgressText(review) {
    if (!review) return '';
    if (review.stage >= 3 || (review.dueAt === 0 && review.lastReviewedAt > 0)) return '三轮复习已完成';
    return `复习进度 ${review.stage}/3`;
  }

  function reviewBannerHtml(verdict, assisted) {
    const learning = getLearningState().problems[String(problem.id)];
    const review = learning?.review;
    const inProgress = review && !(review.stage >= 3 || (review.dueAt === 0 && review.lastReviewedAt > 0));
    if (!inProgress) return '';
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
      const learning = getLearningState().problems[String(problem.id)];
      const text = reviewProgressText(learning?.review);
      const q = reviewQueueNext();
      if (q && q.next !== undefined) {
        status.innerHTML = `${escapeHtml(text)} · <a class="review-next" href="#/problem/${q.next}">继续下一道错题 →</a>`;
      } else if (q) {
        try { sessionStorage.removeItem(sessionKey('hot100_review_queue')); } catch { /* 忽略 */ }
        status.textContent = `${text} · 复习队列已完成`;
      } else {
        status.textContent = text;
      }
      renderMistakeInfo();
    };
    $('#review-pass-btn')?.addEventListener('click', () => {
      const result = recordProblemReview(problem.id, true);
      if (!reportStorage(result, '记录复习')) return;
      $('#review-pass-btn').disabled = true;
      $('#review-ignore-btn').disabled = true;
      afterMark();
    });
    $('#review-ignore-btn')?.addEventListener('click', () => {
      $('#review-pass-btn').closest('.review-banner').remove();
    });
    $('#review-fail-btn')?.addEventListener('click', () => {
      const result = recordProblemReview(problem.id, false);
      if (!reportStorage(result, '记录复习')) return;
      $('#review-fail-btn').disabled = true;
      afterMark();
    });
  }

  function renderMistakeInfo() {
    const slot = $('#mistake-info-slot');
    if (!isMistake(problem.id)) {
      slot.innerHTML = '';
      return;
    }
    const learning = getLearningState().problems[String(problem.id)];
    const mistake = learning?.mistake;
    const review = learning?.review;
    const reason = mistake?.reason ? `<span class="error-badge">${escapeHtml(mistake.reason)}</span>` : '';
    const note = mistake?.note ? escapeHtml(mistake.note.length > 60 ? mistake.note.slice(0, 60) + '…' : mistake.note) : '';
    const progress = review ? reviewProgressText(review) : '';
    slot.innerHTML = `
      <details class="mistake-info">
        <summary>错题信息 ${reason} ${progress ? `· ${escapeHtml(progress)}` : ''}</summary>
        ${note ? `<p>${note}</p>` : '<p>暂无复盘笔记。</p>'}
      </details>`;
  }

  function bindResultActions(verdict) {
    resultsBody.querySelectorAll('[data-copy-result]').forEach((button) => {
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(button.dataset.copyResult);
          button.textContent = '已复制 ✓';
        } catch {
          button.textContent = '复制失败';
        }
      });
    });
    bindReviewBanner();
    if (verdict.status !== 'fail') return;
    let reason = '';
    resultsBody.querySelectorAll('.mistake-reason').forEach((button) => {
      button.addEventListener('click', () => {
        reason = button.dataset.reason;
        resultsBody.querySelectorAll('.mistake-reason').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      });
    });
    $('#save-mistake-details')?.addEventListener('click', () => {
      const status = $('#mistake-save-status');
      const result = updateMistakeDetails(problem.id, { reason, note: $('#mistake-note').value });
      if (reportStorage(result, '保存复盘')) {
        status.textContent = '已保存';
        renderMistakeInfo();
      }
    });
  }

  function focusResults() {
    setConsoleTab('result', { expand: true });
    if (mobileMedia.matches) showMobileTab('result');
    const rect = consolePanel.getBoundingClientRect();
    const visible = rect.top >= 0 && rect.bottom <= window.innerHeight;
    if (!visible) consolePanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderVerdict(verdict, runLang, assisted, { focus = true } = {}) {
    lastSubmission = { verdict, runLang, assisted };
    lastCustomRun = null;
    resultEmpty.hidden = true;
    resultsEl.hidden = false;
    resultsHead.className = 'verdict-banner';
    if (verdict.status === 'unavailable') {
      editor?.clearError();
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
      if (editor && verdict.errorLine) editor.setError(verdict.errorLine, verdict.error);
      bindResultActions(verdict);
      if (focus) focusResults();
      return;
    }
    editor?.clearError();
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
    const nextLink = verdict.status === 'pass' && nextProblem
      ? `<a class="btn small primary result-next" href="#/problem/${nextProblem.id}">下一题 →</a>`
      : '';
    resultsHead.classList.add(verdict.status === 'pass' ? 'pass' : 'fail');
    const failHeadline = isExam
      ? `答案错误 · 通过 ${passed}/${total} (${passPct}%)`
      : `答案错误 (${passed}/${total})`;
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
      if (!c.pass && c.got !== undefined && c.expected !== undefined && String(c.expected).length <= RESULT_TRUNC && String(c.got).length <= RESULT_TRUNC) {
        const diff = diffPair(c.expected, c.got);
        expectedHtml = diff.expectedHtml;
        gotHtml = diff.gotHtml;
      }
      const errorBadge = c.errorType ? `<span class="error-badge">${escapeHtml(c.errorType)}</span>` : '';
      const timeBadge = typeof c.timeMs === 'number' ? `<span class="case-time tabular">${c.timeMs} ms</span>` : '';
      const rawError = c.rawError
        ? `<details class="raw-error-wrap"><summary>原始错误堆栈</summary><pre class="raw-error">${escapeHtml(c.rawError)}</pre></details>`
        : '';
      const stdout = c.stdout ? resultValue('控制台', c.stdout) : '';
      return `<div class="case ${c.pass ? 'pass' : 'fail'}">
        <div class="case-title">${c.pass ? '<span class="ok">✓</span>' : '<span class="no">✗</span>'} 用例 ${c.index + 1} ${errorBadge}${timeBadge}</div>
        ${resultValue('输入', c.input)}
        ${resultValue('预期输出', c.expected, expectedHtml)}
        ${c.got !== undefined ? resultValue('实际输出', c.got, gotHtml) : ''}
        ${stdout}
        ${c.error ? resultValue('错误信息', c.error) : ''}
        ${rawError}
      </div>`;
    };

    const passedCases = verdict.cases.filter((c) => c.pass);
    const failedCases = verdict.cases.filter((c) => !c.pass);
    if (isExam && verdict.status === 'fail') {
      const firstFail = failedCases[0];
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
            ${!(problem.design && state.mode === 'core') ? '<button type="button" class="btn small" id="exam-goto-input">去自测输入排查</button>' : ''}
            <button type="button" class="btn small ghost" id="exam-switch-practice">切回练习模式查看</button>
          </div>
        </div>`;
      resultsBody.innerHTML =
        reviewBannerHtml(verdict, assisted) +
        examCard +
        failureReviewHtml();
      resultsBody.querySelector('#exam-goto-input')?.addEventListener('click', () => {
        setConsoleTab('input', { expand: true });
        $('#custom-input')?.focus();
      });
      resultsBody.querySelector('#exam-switch-practice')?.addEventListener('click', () => {
        setJudgeMode('practice');
      });
    } else {
      const passedSummary = passedCases.length
        ? `<details class="passed-cases">
            <summary>✓ ${passedCases.length} 个通过（点击展开）</summary>
            <div class="passed-case-tabs" role="tablist" aria-label="已通过用例">
              ${passedCases
                .map((c, idx) => `<button type="button" role="tab" class="passed-case-pill${idx === 0 ? ' active' : ''}" data-passed-idx="${idx}" aria-selected="${idx === 0}">用例 ${c.index + 1}</button>`)
                .join('')}
            </div>
            <div class="passed-case-detail">${caseCard(passedCases[0])}</div>
          </details>`
        : '';
      resultsBody.innerHTML =
        reviewBannerHtml(verdict, assisted) +
        passedSummary +
        failedCases.map(caseCard).join('') +
        (verdict.status === 'fail' ? failureReviewHtml() : '');
      const passedBox = resultsBody.querySelector('.passed-cases');
      if (passedBox && passedCases.length > 1) {
        passedBox.addEventListener('click', (e) => {
          const pill = e.target.closest('[data-passed-idx]');
          if (!pill) return;
          const idx = Number(pill.dataset.passedIdx);
          const target = passedCases[idx];
          if (!target) return;
          passedBox.querySelectorAll('[data-passed-idx]').forEach((btn, i) => {
            const active = i === idx;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', String(active));
          });
          const detail = passedBox.querySelector('.passed-case-detail');
          if (detail) {
            detail.innerHTML = caseCard(target);
            bindResultActions(verdict);
          }
        });
      }
    }
    if (verdict.status === 'fail' && verdict.errorLine && editor) {
      const failing = verdict.cases.find((c) => !c.pass && c.errorLine);
      editor.setError(verdict.errorLine, failing ? failing.error : '此行出错');
    }
    bindResultActions(verdict);
    if (focus) focusResults();
  }

  async function run() {
    if (state.running || !editor) return;
    cancelSyntaxCheck();
    flushDraft();
    const snapshot = Object.freeze({
      code: editor.getValue(),
      problem,
      mode: state.mode,
      lang: state.lang,
      assisted: state.assisted,
    });
    const token = ++runToken;
    state.running = true;
    runBtn.disabled = true;
    runStatus.textContent = '判题中…';
    try {
      const verdict = await judge({
        code: snapshot.code,
        problem: snapshot.problem,
        mode: snapshot.mode,
        lang: snapshot.lang,
        onStatus: (stage) => {
          if (!validRoute(token, runToken)) return;
          runStatus.textContent = stage === 'loading' ? '加载 Python 环境中…' : stage === 'compiling' ? `${compilerLocation}编译运行 ${LANG_LABEL[snapshot.lang] || snapshot.lang}…` : '判题中…';
        },
      });
      if (!validRoute(token, runToken)) return;
      renderVerdict(verdict, snapshot.lang, snapshot.assisted);
      if (verdict.status === 'unavailable') return;
      const outcome = verdict.status === 'pass' ? 'pass' : verdict.status === 'fail' ? 'fail' : 'error';
      reportStorage(recordLearningAttempt(problem.id, snapshot.mode, outcome, { assisted: snapshot.assisted, lang: snapshot.lang }), '保存学习记录');
      updateMistakeBtn();
      renderMistakeInfo();
      if (state.consoleTab === 'history') renderProblemHistory();
      await syncRecords().catch(() => {});
    } catch (err) {
      if (!validRoute(token, runToken)) return;
      renderVerdict({ status: 'compileError', error: String(err), cases: [] }, snapshot.lang, snapshot.assisted);
    } finally {
      if (validRoute(token, runToken)) {
        state.running = false;
        runBtn.disabled = false;
        runStatus.textContent = '';
      }
    }
  }

  // ---------- 模式 / 语言切换 ----------

  function switchTarget() {
    invalidateAsync();
    state.solMode = state.mode;
    if (['python', 'javascript', 'cpp'].includes(state.lang)) state.solLang = state.lang;
    container.querySelectorAll('#mode-seg button').forEach((button) => button.classList.toggle('active', button.dataset.mode === state.mode));
    container.querySelectorAll('#lang-seg button').forEach((button) => button.classList.toggle('active', button.dataset.lang === state.lang));
    if (editor) {
      editor.setLanguage(state.lang);
      editor.setValue(initialCode());
    }
    updateHint();
    syncCustomTest();
    renderPanel();
  }

  const mobileMedia = window.matchMedia('(max-width: 900px)');

  function showMobileTab(tab, { focus = false } = {}) {
    state.mobileTab = tab;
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
    // 移动端在「代码」页签下也保留底部控制台，便于直接点击「自测运行 / 执行并判题」
    resultPane.hidden = mobile && tab === 'problem';
    problemPane.setAttribute('aria-hidden', String(problemPane.hidden));
    codePane.setAttribute('aria-hidden', String(codePane.hidden));
    resultPane.setAttribute('aria-hidden', String(resultPane.hidden));
    if (!mobile || tab === 'code') requestAnimationFrame(() => editor?.layout?.());
  }

  function adjacentTab(buttons, current, direction) {
    const index = buttons.indexOf(current);
    return buttons[(index + direction + buttons.length) % buttons.length];
  }

  function moveTabFocus(buttons, current, direction) {
    adjacentTab(buttons, current, direction).focus();
  }

  $('#mobile-work-tabs').addEventListener('click', (event) => {
    const tab = event.target.dataset.mobileTab;
    if (tab) showMobileTab(tab);
  });
  $('#mobile-work-tabs').addEventListener('keydown', (event) => {
    const buttons = [...container.querySelectorAll('[data-mobile-tab]')];
    let next;
    if (event.key === 'ArrowRight') next = adjacentTab(buttons, event.target, 1);
    else if (event.key === 'ArrowLeft') next = adjacentTab(buttons, event.target, -1);
    else return;
    event.preventDefault();
    showMobileTab(next.dataset.mobileTab, { focus: true });
  });
  const onMobileMediaChange = () => showMobileTab(state.mobileTab);
  mobileMedia.addEventListener('change', onMobileMediaChange);

  // ---------- 事件绑定 ----------

  let modeNoticeTimer = 0;
  function flashNotice(text) {
    clearTimeout(modeNoticeTimer);
    runStatus.textContent = text;
    modeNoticeTimer = setTimeout(() => {
      if (!disposed && runStatus.textContent === text) runStatus.textContent = '';
    }, 2800);
  }
  $('#mode-seg').addEventListener('click', (event) => {
    const mode = event.target.dataset.mode;
    if (!mode || mode === state.mode) return;
    flushDraft();
    const autoSwitched = mode === 'core' && ACM_ONLY_LANGS.has(state.lang);
    state.mode = mode;
    if (autoSwitched) {
      state.lang = 'python';
      reportStorage(setLangPref('python'), '保存语言偏好');
    }
    switchTarget();
    if (autoSwitched) flashNotice('核心代码模式已自动切回 Python');
  });
  $('#lang-seg').addEventListener('click', (event) => {
    const lang = event.target.dataset.lang;
    if (!lang || lang === state.lang) return;
    flushDraft();
    const autoSwitched = ACM_ONLY_LANGS.has(lang) && state.mode !== 'acm';
    state.lang = lang;
    if (ACM_ONLY_LANGS.has(lang)) state.mode = 'acm';
    reportStorage(setLangPref(lang), '保存语言偏好');
    switchTarget();
    if (autoSwitched) flashNotice(`${LANG_LABEL[lang]} 当前仅支持 ACM 模式，已自动切换`);
  });
  container.querySelectorAll('.panel-tabs button').forEach((button) => {
    button.addEventListener('click', () => {
      state.tab = button.dataset.tab;
      renderPanel();
    });
  });
  $('.panel-tabs').addEventListener('keydown', (event) => {
    const buttons = [...container.querySelectorAll('.panel-tabs button')];
    if (event.key === 'ArrowRight') moveTabFocus(buttons, event.target, 1);
    else if (event.key === 'ArrowLeft') moveTabFocus(buttons, event.target, -1);
    else return;
    event.preventDefault();
  });
  $('#reset-btn').addEventListener('click', async () => {
    if (!editor) return;
    const ok = await confirmDialog({
      title: '重置代码',
      message: '确定重置为初始模板代码吗？当前代码草稿将被清除。',
      confirmText: '确认重置',
      danger: true,
    });
    if (!ok) return;
    invalidateAsync();
    reportStorage(clearDraft(problem.id, state.mode, state.lang), '清除草稿');
    editor.setValue(templateCode());
    stageCurrentDraft(templateCode());
    flushDraft();
  });
  runBtn.addEventListener('click', run);

  // ---------- 错题集 ----------

  function updateMistakeBtn() {
    const saved = isMistake(problem.id);
    const btn = $('#mistake-btn');
    btn.innerHTML = `${saved ? STAR_FILLED_SVG : STAR_SVG}<span>错题</span>`;
    btn.title = saved ? '已在错题集（点击移除）' : '加入错题集';
    btn.classList.toggle('is-saved', saved);
    btn.setAttribute('aria-pressed', String(saved));
  }
  $('#mistake-btn').addEventListener('click', () => {
    const result = isMistake(problem.id) ? removeMistake(problem.id) : addMistake(problem.id);
    reportStorage(result, '更新错题集');
    updateMistakeBtn();
    renderMistakeInfo();
  });

  // ---------- 初始化 ----------

  renderPanel();
  updateHint();
  syncCustomTest();
  updateMistakeBtn();
  renderMistakeInfo();
  showMobileTab('problem');
  container.querySelectorAll('#mode-seg button').forEach((button) => button.classList.toggle('active', button.dataset.mode === state.mode));
  container.querySelectorAll('#lang-seg button').forEach((button) => button.classList.toggle('active', button.dataset.lang === state.lang));

  // 上一题 / 下一题
  const listQueue = readQueue('hot100_list_queue');
  let prev = null;
  let next = null;
  if (listQueue && listQueue.includes(problem.id)) {
    const qi = listQueue.indexOf(problem.id);
    prev = problems.find((item) => item.id === listQueue[qi - 1]) || null;
    next = problems.find((item) => item.id === listQueue[qi + 1]) || null;
  } else {
    const idx = problems.findIndex((item) => item.id === problem.id);
    prev = problems[idx - 1] || null;
    next = problems[idx + 1] || null;
  }
  const nextProblem = next;
  $('#pnav').innerHTML = `
    ${prev ? `<a class="btn" href="#/problem/${prev.id}" aria-label="上一题：${escapeHtml(prev.title)}">← ${prev.id}. ${escapeHtml(prev.title)}</a>` : '<span></span>'}
    ${next ? `<a class="btn" href="#/problem/${next.id}" aria-label="下一题：${escapeHtml(next.title)}">${next.id}. ${escapeHtml(next.title)} →</a>` : '<span></span>'}
  `;

  // 编辑器高度
  const editorHost = $('#editor-host');
  const resizeEl = $('#editor-resize');
  const minEditorHeight = 200;
  const maxEditorHeight = () => Math.min(1200, Math.max(minEditorHeight, Math.round(window.innerHeight * 0.8)));
  let resizeStart = null;

  function setEditorHeight(height) {
    const nextHeight = Math.min(Math.max(Math.round(height), minEditorHeight), maxEditorHeight());
    editorHost.style.height = `${nextHeight}px`;
    const fallback = editorHost.querySelector('.editor-fallback');
    if (fallback) fallback.style.height = `${nextHeight}px`;
    resizeEl.setAttribute('aria-valuenow', String(nextHeight));
    resizeEl.setAttribute('aria-valuemax', String(maxEditorHeight()));
  }

  function persistEditorHeight() {
    reportStorage(saveEditorHeight(editorHost.offsetHeight), '保存编辑器高度');
  }

  setEditorHeight(getEditorHeight());

  const onResizePointerMove = (event) => {
    if (!resizeStart || event.pointerId !== resizeStart.pointerId) return;
    setEditorHeight(resizeStart.height + event.clientY - resizeStart.y);
  };
  const onResizePointerEnd = (event) => {
    if (!resizeStart || event.pointerId !== resizeStart.pointerId) return;
    resizeStart = null;
    if (resizeEl.hasPointerCapture(event.pointerId)) resizeEl.releasePointerCapture(event.pointerId);
    persistEditorHeight();
  };
  const onResizePointerDown = (event) => {
    event.preventDefault();
    resizeStart = { pointerId: event.pointerId, y: event.clientY, height: editorHost.offsetHeight };
    resizeEl.setPointerCapture(event.pointerId);
  };
  const onResizeKeydown = (event) => {
    const step = event.shiftKey ? 40 : 10;
    if (event.key === 'ArrowUp') setEditorHeight(editorHost.offsetHeight - step);
    else if (event.key === 'ArrowDown') setEditorHeight(editorHost.offsetHeight + step);
    else if (event.key === 'Home') setEditorHeight(minEditorHeight);
    else if (event.key === 'End') setEditorHeight(maxEditorHeight());
    else return;
    event.preventDefault();
    persistEditorHeight();
  };
  resizeEl.addEventListener('pointerdown', onResizePointerDown);
  resizeEl.addEventListener('pointermove', onResizePointerMove);
  resizeEl.addEventListener('pointerup', onResizePointerEnd);
  resizeEl.addEventListener('pointercancel', onResizePointerEnd);
  resizeEl.addEventListener('keydown', onResizeKeydown);

  // 控制台高度拖拽（拖拽顶边调整 .console-body 高度）
  const CONSOLE_HEIGHT_KEY = 'hot100_console_height_v1';
  const consoleBody = $('#console-body');
  const consoleResizeEl = $('#console-resize');
  const minConsoleHeight = 160;
  const maxConsoleHeight = () => Math.min(600, Math.max(minConsoleHeight, Math.round(window.innerHeight * 0.65)));
  let consoleResizeStart = null;

  function setConsoleHeight(height) {
    const next = Math.min(Math.max(Math.round(height), minConsoleHeight), maxConsoleHeight());
    consoleBody.style.height = `${next}px`;
    consoleBody.style.maxHeight = `${next}px`;
    consoleResizeEl.setAttribute('aria-valuenow', String(next));
    consoleResizeEl.setAttribute('aria-valuemax', String(maxConsoleHeight()));
  }

  function persistConsoleHeight() {
    try { localStorage.setItem(CONSOLE_HEIGHT_KEY, String(consoleBody.offsetHeight)); } catch { /* ignore */ }
  }

  try {
    const savedConsoleH = Number(localStorage.getItem(CONSOLE_HEIGHT_KEY));
    if (Number.isFinite(savedConsoleH) && savedConsoleH >= minConsoleHeight) setConsoleHeight(savedConsoleH);
  } catch { /* ignore */ }

  consoleResizeEl.addEventListener('pointerdown', (event) => {
    if (consolePanel.classList.contains('collapsed')) return;
    event.preventDefault();
    consoleResizeStart = { pointerId: event.pointerId, y: event.clientY, height: consoleBody.offsetHeight };
    consoleResizeEl.setPointerCapture(event.pointerId);
  });
  consoleResizeEl.addEventListener('pointermove', (event) => {
    if (!consoleResizeStart || event.pointerId !== consoleResizeStart.pointerId) return;
    setConsoleHeight(consoleResizeStart.height + (consoleResizeStart.y - event.clientY));
  });
  const endConsoleResize = (event) => {
    if (!consoleResizeStart || event.pointerId !== consoleResizeStart.pointerId) return;
    consoleResizeStart = null;
    if (consoleResizeEl.hasPointerCapture(event.pointerId)) consoleResizeEl.releasePointerCapture(event.pointerId);
    persistConsoleHeight();
  };
  consoleResizeEl.addEventListener('pointerup', endConsoleResize);
  consoleResizeEl.addEventListener('pointercancel', endConsoleResize);
  consoleResizeEl.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 40 : 12;
    if (event.key === 'ArrowUp') setConsoleHeight(consoleBody.offsetHeight + step);
    else if (event.key === 'ArrowDown') setConsoleHeight(consoleBody.offsetHeight - step);
    else return;
    event.preventDefault();
    persistConsoleHeight();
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
    return clamped;
  }
  try {
    const savedRatio = Number(localStorage.getItem(SPLIT_KEY));
    if (Number.isFinite(savedRatio) && savedRatio >= 30 && savedRatio <= 68) applySplitRatio(savedRatio);
  } catch {}

  const onSplitDown = (event) => {
    if (mobileMedia.matches) return;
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
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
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
        location.hash = `#/problem/${dest.id}`;
      }
    }
  };
  document.addEventListener('keydown', onKeydown);

  const onPageHide = () => flushDraft();
  window.addEventListener('pagehide', onPageHide);

  createEditor(editorHost, {
    language: state.lang,
    value: initialCode(),
    onChange: (value) => {
      reportStorage(stageDraft(problem.id, state.mode, state.lang, value), '暂存草稿');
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
    unbindTopbar();
    invalidateAsync();
    flushDraft();
    directory.dispose();
    clearTimeout(customInputTimer);
    reportStorage(saveCustomInput(problem.id, state.mode, $('#custom-input').value), '保存自测输入');
    disposed = true;
    document.removeEventListener('keydown', onKeydown);
    window.removeEventListener('pagehide', onPageHide);
    mobileMedia.removeEventListener('change', onMobileMediaChange);
    resizeEl.removeEventListener('pointerdown', onResizePointerDown);
    resizeEl.removeEventListener('pointermove', onResizePointerMove);
    resizeEl.removeEventListener('pointerup', onResizePointerEnd);
    resizeEl.removeEventListener('pointercancel', onResizePointerEnd);
    resizeEl.removeEventListener('keydown', onResizeKeydown);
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
