// 轻量内置确认框：替代浏览器原生 window.confirm()，适配浅/深色主题并支持危险操作视觉区分

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function confirmDialog({
  title = '请确认',
  message = '',
  confirmText = '确定',
  cancelText = '取消',
  danger = false,
} = {}) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;
    const backdrop = document.createElement('div');
    backdrop.className = 'confirm-backdrop';
    backdrop.setAttribute('role', 'alertdialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'confirm-dialog-title');

    backdrop.innerHTML = `
      <div class="confirm-dialog">
        <div class="confirm-head">
          <h3 id="confirm-dialog-title">${escapeHtml(title)}</h3>
        </div>
        ${message ? `<p class="confirm-msg">${escapeHtml(message).replace(/\n/g, '<br>')}</p>` : ''}
        <div class="confirm-actions">
          <button type="button" class="btn" data-confirm-cancel>${escapeHtml(cancelText)}</button>
          <button type="button" class="btn ${danger ? 'danger' : 'primary'}" data-confirm-ok>${escapeHtml(confirmText)}</button>
        </div>
      </div>
    `;

    let settled = false;
    function finish(result) {
      if (settled) return;
      settled = true;
      document.removeEventListener('keydown', onKeydown, true);
      backdrop.remove();
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch { /* ignore */ }
      }
      resolve(result);
    }

    function onKeydown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        finish(false);
      }
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-confirm-cancel]')) {
        finish(false);
      } else if (e.target.closest('[data-confirm-ok]')) {
        finish(true);
      }
    });

    document.addEventListener('keydown', onKeydown, true);
    document.body.appendChild(backdrop);

    requestAnimationFrame(() => {
      backdrop.classList.add('open');
      const focusTarget = backdrop.querySelector(danger ? '[data-confirm-cancel]' : '[data-confirm-ok]');
      focusTarget?.focus();
    });
  });
}
