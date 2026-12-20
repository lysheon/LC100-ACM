

const INDENT = '    ';

// 降级 textarea 的 Tab 支持：Tab 插入 4 空格（选中跨行时整体缩进），Shift+Tab 取消缩进
function handleIndentKeydown(event) {
  if (event.key !== 'Tab') return;
  event.preventDefault();
  const textarea = event.currentTarget;
  const { selectionStart: start, selectionEnd: end, value } = textarea;
  if (!event.shiftKey && start === end) {
    textarea.value = value.slice(0, start) + INDENT + value.slice(end);
    textarea.selectionStart = textarea.selectionEnd = start + INDENT.length;
  } else {
    const lineStart = value.slice(0, start).lastIndexOf('\n') + 1;
    const nextNl = value.indexOf('\n', end);
    const lineEnd = nextNl === -1 ? value.length : nextNl;
    const lines = value.slice(lineStart, lineEnd).split('\n');
    let firstShift = 0;
    let totalShift = 0;
    const nextLines = lines.map((line, index) => {
      if (event.shiftKey) {
        const match = line.match(/^( {1,4}|\t)/);
        const cut = match ? match[1].length : 0;
        if (index === 0) firstShift = cut;
        totalShift += cut;
        return line.slice(cut);
      }
      totalShift += INDENT.length;
      return INDENT + line;
    });
    textarea.value = value.slice(0, lineStart) + nextLines.join('\n') + value.slice(lineEnd);
    if (event.shiftKey) {
      textarea.selectionStart = Math.max(lineStart, start - firstShift);
      textarea.selectionEnd = Math.max(lineStart, end - totalShift);
    } else {
      textarea.selectionStart = start + INDENT.length;
      textarea.selectionEnd = end + totalShift;
    }
  }
  // 程序化修改后补发 input，让 onChange 等监听逻辑照常工作
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
}


export { handleIndentKeydown };
