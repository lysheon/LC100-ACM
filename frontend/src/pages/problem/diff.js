import { escapeHtml } from './format.js';
  export function visualizeWhitespace(text) {
    const symbols = { ' ': '·', '\t': '⇥', '\n': '⏎' };
    return escapeHtml(text).replace(/[ \t\n]/g, c =>
      `<span class="whitespace">${symbols[c]}</span>` + (c === '\n' ? '\n' : '')
    );
  }

  export function whitespaceMismatch(expected, got) {
    return expected !== got && expected.replace(/\s/g, '') === got.replace(/\s/g, '');
  }


  // ---------- 判题结果 ----------

  export function whitespaceNote(expected, got, passed) {
    if (passed !== false || got === undefined || !whitespaceMismatch(expected, got)) return '';
    return '<div class="mode-note">输出的空白字符不同。末尾一个换行不影响判题。⏎ 表示换行，· 表示空格，⇥ 表示制表符。</div>';
  }

  export function diffPair(expected, got, showWhitespace = false) {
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

  export function resultValue(label, value, html) {
    const text = String(value ?? '');
    const rendered = text === '' ? '<span class="empty-value">（空）</span>' : html ?? escapeHtml(text);
    if (text.length <= RESULT_TRUNC) {
      return `<div class="io-row"><span class="io-label">${label}</span><div class="io-box"><pre>${rendered}</pre><button type="button" class="result-copy io-copy" data-copy-result="${escapeHtml(text)}" aria-label="复制${label}">复制</button></div></div>`;
    }
    return `<div class="io-row result-long"><span class="io-label">${label}</span>
      <div class="io-box"><details><summary>${escapeHtml(text.slice(0, RESULT_TRUNC))}\n…（共 ${text.length} 字符，展开全文）</summary><pre>${escapeHtml(text)}</pre></details><button type="button" class="result-copy io-copy" data-copy-result="${escapeHtml(text)}" aria-label="复制${label}全文">复制全文</button></div>
    </div>`;
  }
