export function mountKeyboard(workspace) {
  // 快捷键
  const onKeydown = event => {
    if (
      event.isComposing ||
      event.target.id === 'problem-summary' ||
      event.target.closest('[role="dialog"], dialog')
    )
      return;
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      workspace.submission.run();
      return;
    }
    if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const target = event.target;
      const inEditable =
        target.closest('input, textarea, select, [contenteditable="true"]') ||
        target.closest('.monaco-editor') ||
        target.isContentEditable;
      if (inEditable) return;
      const dest = event.key === 'ArrowLeft' ? workspace.navigation.prev : workspace.navigation.next;
      if (dest) {
        event.preventDefault();
        location.hash = workspace.navigation.problemHref(dest.id);
      }
    }
  };
  document.addEventListener('keydown', onKeydown, true);

  function dispose() {
    document.removeEventListener('keydown', onKeydown, true);
  }

  return { dispose };
}
