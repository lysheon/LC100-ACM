import {
  DEFAULT_EDITOR_HEIGHT,
  getEditorHeight,
  setEditorHeight as saveEditorHeight,
} from '../../services/account.js';

export function mountLayout(workspace) {
  const { state, session, $, reportStorage } = workspace;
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
  try {
    previousConsoleHeight = Number(localStorage.getItem('hot100_console_height_v1'));
  } catch {}

  function sizeWorkspace() {
    if (workspace.mobile.mobileMedia.matches || !work.clientHeight || state.consoleCollapsed) return;
    const room = work.clientHeight - resizeEl.offsetHeight;
    const toolbar = $('.editor-toolbar').offsetHeight + 2;
    const maxEditor = Math.max(minEditorHeight, room - minResultHeight - toolbar);
    const nominal =
      previousConsoleHeight > 0 ? previousConsoleHeight + 44 : Math.min(360, Math.max(248, room * 0.4));
    const next = Math.round(
      Math.max(minEditorHeight, Math.min(maxEditor, preferredHeight ?? room - toolbar - nominal)),
    );
    work.style.setProperty('--console-size', room - toolbar - next + 'px');
    resizeEl.setAttribute('aria-valuenow', String(next));
    resizeEl.setAttribute('aria-valuemax', String(maxEditor));
  }

  const workspaceObserver = new ResizeObserver(sizeWorkspace);
  workspaceObserver.observe(work);
  workspaceObserver.observe($('.editor-toolbar'));
  sizeWorkspace();

  function persistEditorHeight() {
    preferredHeight = Math.min(
      1200,
      Math.max(minEditorHeight, Number(resizeEl.getAttribute('aria-valuenow'))),
    );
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
    try {
      localStorage.removeItem('hot100_console_height_v1');
    } catch {}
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

  const onSplitDown = event => {
    if (workspace.mobile.mobileMedia.matches || event.button !== 0) return;
    event.preventDefault();
    const rect = pmainEl.getBoundingClientRect();
    splitDrag = { pointerId: event.pointerId, left: rect.left, width: rect.width };
    splitGutter.setPointerCapture(event.pointerId);
    splitGutter.classList.add('dragging');
  };
  const onSplitMove = event => {
    if (!splitDrag || event.pointerId !== splitDrag.pointerId) return;
    const pct = ((event.clientX - splitDrag.left) / splitDrag.width) * 100;
    applySplitRatio(pct);
    session.editor?.layout?.();
  };
  const onSplitEnd = event => {
    if (!splitDrag || event.pointerId !== splitDrag.pointerId) return;
    const pct = applySplitRatio(((event.clientX - splitDrag.left) / splitDrag.width) * 100);
    splitDrag = null;
    splitGutter.classList.remove('dragging');
    if (splitGutter.hasPointerCapture(event.pointerId)) splitGutter.releasePointerCapture(event.pointerId);
    try {
      localStorage.setItem(SPLIT_KEY, String(Math.round(pct)));
    } catch {}
    session.editor?.layout?.();
  };
  const onSplitDblClick = () => {
    applySplitRatio(46);
    try {
      localStorage.removeItem(SPLIT_KEY);
    } catch {}
    session.editor?.layout?.();
  };
  splitGutter.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const ratio = Number(splitGutter.getAttribute('aria-valuenow'));
    const step = event.shiftKey ? 5 : 1;
    const next = { ArrowLeft: ratio - step, ArrowRight: ratio + step, Home: 30, End: 68 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const pct = applySplitRatio(next);
    try {
      localStorage.setItem(SPLIT_KEY, String(pct));
    } catch {}
    session.editor?.layout?.();
  });
  splitGutter.addEventListener('pointerdown', onSplitDown);
  splitGutter.addEventListener('pointermove', onSplitMove);
  splitGutter.addEventListener('pointerup', onSplitEnd);
  splitGutter.addEventListener('pointercancel', onSplitEnd);
  splitGutter.addEventListener('dblclick', onSplitDblClick);

  function dispose() {
    workspaceObserver.disconnect();
    splitGutter.removeEventListener('pointerdown', onSplitDown);
    splitGutter.removeEventListener('pointermove', onSplitMove);
    splitGutter.removeEventListener('pointerup', onSplitEnd);
    splitGutter.removeEventListener('pointercancel', onSplitEnd);
    splitGutter.removeEventListener('dblclick', onSplitDblClick);
  }

  return { editorHost, sizeWorkspace, dispose };
}
