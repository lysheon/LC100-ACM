// 极简自定义下拉组件：彻底替代原生 <select> 渲染，消除跨浏览器双箭头问题
// 保留原生 <select> 作为无障碍与表单值同步载体，支持键盘导航与点击外部关闭。

const CHEVRON_SVG =
  '<svg class="cselect-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

const CHECK_SVG =
  '<svg class="cselect-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const activeInstances = new Set();

function closeAll(except = null) {
  for (const inst of activeInstances) {
    if (inst !== except) inst.close();
  }
}

let globalBound = false;
function ensureGlobalListeners() {
  if (globalBound) return;
  globalBound = true;
  document.addEventListener('click', (e) => {
    for (const inst of activeInstances) {
      if (!inst.wrap.contains(e.target)) inst.close();
    }
  });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape') return;
      let closedAny = false;
      for (const inst of activeInstances) {
        if (inst.isOpen()) {
          inst.close({ restoreFocus: true });
          closedAny = true;
        }
      }
      if (closedAny) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
}

export function enhanceSelect(selectEl) {
  if (!selectEl || selectEl.dataset.enhanced === '1') return () => {};
  selectEl.dataset.enhanced = '1';
  ensureGlobalListeners();

  const wrap = document.createElement('div');
  wrap.className = 'cselect';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'cselect-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  const labelAttr = selectEl.getAttribute('aria-label');

  const labelSpan = document.createElement('span');
  labelSpan.className = 'cselect-label';
  trigger.append(labelSpan);
  trigger.insertAdjacentHTML('beforeend', CHEVRON_SVG);

  const menu = document.createElement('div');
  menu.className = 'cselect-menu';
  if (labelAttr) menu.setAttribute('aria-label', labelAttr);
  if (selectEl.id) {
    menu.id = selectEl.id + '-options';
    trigger.setAttribute('aria-controls', menu.id);
  }
  menu.setAttribute('role', 'listbox');
  menu.hidden = true;

  selectEl.classList.add('native-select-hidden');
  selectEl.tabIndex = -1;
  selectEl.setAttribute('aria-hidden', 'true');
  selectEl.before(wrap);
  wrap.append(selectEl, trigger, menu);

  let isOpen = false;
  let focusIdx = -1;

  function renderOptions() {
    const opts = [...selectEl.options];
    const currentVal = selectEl.value;
    const selectedOpt = opts.find((o) => o.value === currentVal) || opts[0];
    labelSpan.textContent = selectedOpt ? selectedOpt.textContent : '';
    if (labelAttr) trigger.setAttribute('aria-label', labelSpan.textContent + ' · ' + labelAttr);

    menu.innerHTML = opts
      .map((o, idx) => {
        const selected = o.value === currentVal;
        return `<button type="button" class="cselect-opt${selected ? ' selected' : ''}" role="option" tabindex="-1" aria-selected="${selected}" data-val="${escapeHtml(o.value)}" data-idx="${idx}">
          <span class="cselect-opt-text">${escapeHtml(o.textContent)}</span>
          ${selected ? CHECK_SVG : '<span class="cselect-check-spacer"></span>'}
        </button>`;
      })
      .join('');
  }

  function open() {
    if (isOpen) return;
    closeAll(inst);
    renderOptions();
    isOpen = true;
    menu.classList.remove('align-right');
    menu.hidden = false;
    wrap.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    const boundaryEl = wrap.closest('.drawer-panel');
    const maxRight = boundaryEl ? boundaryEl.getBoundingClientRect().right : window.innerWidth;
    if (menu.getBoundingClientRect().right > maxRight - 12) {
      menu.classList.add('align-right');
    }
    const opts = [...menu.querySelectorAll('.cselect-opt')];
    focusIdx = Math.max(0, opts.findIndex((o) => o.classList.contains('selected')));
    menu.querySelector('.cselect-opt.selected')?.scrollIntoView({ block: 'nearest' });
  }

  function close({ restoreFocus = false } = {}) {
    if (!isOpen) return;
    isOpen = false;
    menu.hidden = true;
    wrap.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus();
  }

  function commitValue(val) {
    const changed = selectEl.value !== val;
    nativeDescriptor.set.call(selectEl, val);
    renderOptions();
    close({ restoreFocus: true });
    if (changed) selectEl.dispatchEvent(new Event('change', { bubbles: true }));
  }

  const nativeDescriptor = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  Object.defineProperty(selectEl, 'value', {
    configurable: true,
    get() {
      return nativeDescriptor.get.call(selectEl);
    },
    set(next) {
      nativeDescriptor.set.call(selectEl, next);
      renderOptions();
    },
  });

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen) close();
    else open();
  });

  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && isOpen) {
      close();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isOpen) open();
      else {
        const opts = [...menu.querySelectorAll('.cselect-opt')];
        if (!opts.length) return;
        if (e.key === 'ArrowDown') focusIdx = (focusIdx + 1) % opts.length;
        else if (e.key === 'ArrowUp') focusIdx = (focusIdx - 1 + opts.length) % opts.length;
        else if ((e.key === 'Enter' || e.key === ' ') && opts[focusIdx]) {
          commitValue(opts[focusIdx].dataset.val);
          return;
        }
        opts.forEach((o, i) => o.classList.toggle('focused', i === focusIdx));
        opts[focusIdx]?.scrollIntoView({ block: 'nearest' });
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      close({ restoreFocus: true });
    }
  });

  menu.addEventListener('click', (e) => {
    const opt = e.target.closest('.cselect-opt');
    if (!opt) return;
    commitValue(opt.dataset.val);
  });

  const inst = { wrap, close, isOpen: () => isOpen };
  activeInstances.add(inst);
  renderOptions();

  const cleanup = () => {
    activeInstances.delete(inst);
    delete selectEl.value;
    delete selectEl.dataset.enhanced;
    selectEl.removeAttribute('aria-hidden');
    selectEl.tabIndex = 0;
  };
  cleanup.sync = renderOptions;
  return cleanup;
}

export function enhanceSelects(root) {
  const cleanups = [...root.querySelectorAll('select')].map((el) => enhanceSelect(el));
  return () => cleanups.forEach((fn) => fn());
}
