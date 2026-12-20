export function mountMobile(workspace) {
  const { container, state, session, $ } = workspace;
  const mobileMedia = window.matchMedia('(max-width: 900px)');

  function showMobileTab(tab, { focus = false } = {}) {
    state.mobileTab = tab;
    $('.work').dataset.area = tab;
    const mobile = mobileMedia.matches;
    $('#mobile-work-tabs').hidden = !mobile;
    container.querySelectorAll('[data-mobile-tab]').forEach(button => {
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
    if (mobile && tab === 'result' && state.consoleCollapsed) workspace.console.setConsoleCollapsed(false);
    if (!mobile || tab === 'code') requestAnimationFrame(() => session.editor?.layout?.());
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

  $('#mobile-work-tabs').addEventListener('click', event => {
    const tab = event.target.dataset.mobileTab;
    if (tab) showMobileTab(tab);
  });
  $('#mobile-work-tabs').addEventListener('keydown', event => {
    const next = tabDestination([...container.querySelectorAll('[data-mobile-tab]')], event);
    if (next) showMobileTab(next.dataset.mobileTab, { focus: true });
  });
  const onMobileMediaChange = () => showMobileTab(state.mobileTab);
  mobileMedia.addEventListener('change', onMobileMediaChange);

  function dispose() {
    mobileMedia.removeEventListener('change', onMobileMediaChange);
  }

  return { mobileMedia, showMobileTab, tabDestination, dispose };
}
