import { initAccounts } from './services/account.js';
import { initCmdK } from './components/cmdk.js';
import { route, renderMessage } from './router/index.js';

const app = document.getElementById('app');
try {
  await initAccounts();
  initCmdK();
  document.querySelector('.skip-link')?.addEventListener('click', event => {
    event.preventDefault();
    const target = app.querySelector('h1, h2') || app;
    target.focus();
  });
  window.addEventListener('hashchange', route);
  route();
} catch (error) {
  renderMessage('账号服务暂时不可用', error.message);
  const retry = document.createElement('button');
  retry.className = 'btn primary';
  retry.textContent = '重新加载';
  retry.onclick = () => location.reload();
  app.querySelector('.empty-tip').append(retry);
}
