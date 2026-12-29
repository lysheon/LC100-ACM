import { rankedProblemIds } from '../../../../problems/collections/index.js';
import { LANG_LABEL } from '../../../../shared/languages.js';
import { topbarHtml, modKey } from '../../components/topbar.js';
import { DIFF_LABEL, BUG_SVG, CHEVRON_SVG, EXT_LINK_SVG, RESET_SVG, PLAY_SVG, SUBMIT_SVG } from './icons.js';
import { escapeHtml } from './format.js';
export function renderMarkup(container, problem, state) {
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
        ${problem.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
        <span class="tag limit-tag" title="单组时间限制 5 秒 · 沙箱内存限制 640 MiB">5s · 640M</span>
        ${rankedProblemIds.has(problem.id) ? `<a class="lc-link" href="https://leetcode.cn/problems/${encodeURIComponent(problem.slug)}/" target="_blank" rel="noopener noreferrer" title="在力扣官网查看本题（新标签页打开）"><span>力扣原题</span>${EXT_LINK_SVG}</a>` : ''}
      </div>
      <div class="spacer"></div>
      <div class="seg" id="mode-seg" role="group" aria-label="代码模式">
        <button type="button" data-mode="core" class="active">核心代码</button>
        <button type="button" data-mode="acm">ACM</button>
      </div>
      <select id="lang-seg" aria-label="编程语言">
        ${Object.entries(LANG_LABEL)
          .map(([id, label]) => `<option value="${id}">${label}</option>`)
          .join('')}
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
          <button type="button" role="tab" id="content-tab-submissions" aria-controls="panel-body" data-tab="submissions">提交记录</button>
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
                <button type="button" role="tab" id="console-tab-history" data-console-tab="history" aria-controls="console-pane-history" aria-selected="false">提交历史</button>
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
}
