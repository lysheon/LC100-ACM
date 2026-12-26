import * as store from '../../../shared/records/index.js';
import { actionNames, applyAction } from '../../../shared/records/account-actions.js';
import { getSubmission } from '../../../shared/records/submissions.js';
export * from '../../../shared/records/index.js';

export let user = null;
export let accountsAvailable = false;
export let syncError = '';
let revision = 0;
let pending = [];
let saving;
let timer;
let switching = false;
let lastOrder = 0;
const changeKey = 'lc100-account-change';
const pendingPrefix = () => 'lc100-pending:' + user.id + ':';
export const sessionKey = (key, owner = user) => (owner ? key + ':' + owner.id : key);

async function api(path, data) {
  const bodyText = data === undefined ? undefined : JSON.stringify(data);
  const response = await fetch('/api/account/' + path, {
    method: data === undefined ? 'GET' : 'POST',
    cache: 'no-store',
    credentials: 'same-origin',
    ...(data === undefined
      ? {}
      : {
          headers: { 'Content-Type': 'application/json' },
          body: bodyText,
          keepalive: path === 'sync' && new Blob([bodyText]).size < 48000,
        }),
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    if (path === 'session' && (response.ok || [404, 405, 501].includes(response.status))) return null;
    throw new Error('请使用 npm start 启动账号服务');
  }
  const body = await response.json();
  if (!response.ok) {
    const error = new Error(body.error || '账号服务暂时不可用');
    error.status = response.status;
    throw error;
  }
  return body;
}

const ANON_PREF_KEYS = new Set([
  'hot100_theme_v1',
  'hot100_list_view_v1',
  'hot100_list_filters_v1',
  'hot100_collapsed_groups_v1',
]);

function bindAnonymousStorage() {
  const data = new Map();
  store.bindRecordStorage({
    getItem: key => (ANON_PREF_KEYS.has(key) ? localStorage.getItem(key) : (data.get(key) ?? null)),
    setItem: (key, value) =>
      ANON_PREF_KEYS.has(key) ? localStorage.setItem(key, value) : data.set(key, value),
    removeItem: key => (ANON_PREF_KEYS.has(key) ? localStorage.removeItem(key) : data.delete(key)),
    entries: () => data.entries(),
  });
}

export function hasLegacyGuestRecords() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key.startsWith('hot100_draft_v2:') || key === 'hot100_drafts_v1' || key === 'hot100_custom_v1')
        return true;
      if (key === 'hot100_learning_v2') {
        const learning = JSON.parse(localStorage.getItem(key) || '{}');
        if (
          Object.values(learning?.problems || {}).some(
            p => p?.summary || p?.mistake?.reason || p?.mistake?.note,
          )
        )
          return true;
      }
      if (key === 'hot100_progress_v1' || key === 'hot100_mistakes_v1') {
        const parsed = JSON.parse(localStorage.getItem(key) || '{}');
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length) return true;
      }
    }
  } catch {
    /* ignore */
  }
  return false;
}

function loadEntries(entries) {
  const data = new Map(Object.entries(entries));
  store.bindRecordStorage({
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
    entries: () => data.entries(),
  });
}

function restorePending() {
  const prefix = pendingPrefix();
  return Object.keys(localStorage)
    .filter(key => key.startsWith(prefix))
    .map(key => localStorage.getItem(key))
    .filter(Boolean)
    .map(raw => JSON.parse(raw))
    .sort((a, b) => a.order - b.order);
}

function replayPending() {
  for (const action of pending) {
    // 两个标签可能同时改了同一道错题，最终结果以服务端事务为准。
    try {
      applyAction(action.name, action.args);
    } catch {
      /* 等待服务端确认 */
    }
  }
}

function status(message) {
  syncError = message;
  window.dispatchEvent(new Event('lc100-sync'));
}

async function drain() {
  let conflict = '';
  while (pending.length) {
    const actions = pending.slice(0, 16);
    const result = await api('sync', { account: user.id, revision, actions });
    for (const action of actions) localStorage.removeItem(pendingPrefix() + action.id);
    pending.splice(0, actions.length);
    if (result.rejected?.length) conflict = '部分记录已发生变化：' + result.rejected.join('、');
    revision = result.revision;
    if (result.entries) {
      loadEntries(result.entries);
      replayPending();
    }
  }
  status(conflict);
}

export function syncRecords() {
  clearTimeout(timer);
  if (!user || !pending.length) return saving || Promise.resolve();
  if (!saving)
    saving = drain()
      .catch(error => {
        status(error.message || '记录尚未同步');
        if (error.status === 401 || error.status === 409) location.reload();
        throw error;
      })
      .finally(() => {
        saving = null;
      });
  return saving;
}

export async function refreshRecords() {
  if (!user) return false;
  const previousError = syncError;
  try {
    await syncRecords();
    const previous = revision;
    const session = await api('session?account=' + user.id + '&since=' + previous);
    if (session.user?.id !== user.id) {
      location.reload();
      return false;
    }
    if (session.entries && revision === previous && !pending.length && !saving) {
      loadEntries(session.entries);
      revision = session.revision;
    }
    if (previousError && syncError === previousError && !pending.length && !saving) status('');
  } catch (error) {
    status(error.message || '无法更新刷题记录');
  }
  return true;
}

function commit(name, args) {
  if (!user) return store[name](...args);
  if (switching) return { ok: true, changed: false };
  lastOrder = Math.max(Date.now() * 1000, lastOrder + 1);
  const action = { id: crypto.randomUUID(), order: lastOrder, name, args };
  const key = pendingPrefix() + action.id;
  try {
    localStorage.setItem(key, JSON.stringify(action));
    const result = applyAction(name, args);
    pending.push(action);
    clearTimeout(timer);
    timer = setTimeout(() => syncRecords().catch(() => {}), 80);
    return result;
  } catch (error) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* 返回原始存储错误。 */
    }
    return { ok: false, error };
  }
}

const actions = Object.fromEntries(actionNames.map(name => [name, (...args) => commit(name, args)]));
export const {
  addMistake,
  removeMistake,
  saveProblemSummary,
  setAssistState,
  clearAssistState,
  saveDraft,
  clearDraft,
  saveCustomInput,
  setLangPref,
  setThemePref,
  setListView,
  setCollapsedGroups,
  setEditorHeight,
  setListFilters,
  setOnboardingDismissed,
} = actions;
export const recordLearningAttempt = (id, mode, outcome, options = {}) =>
  actions.recordLearningAttempt(id, mode, outcome, { at: Date.now(), ...options });
export const recordSampleRun = (id, mode, options = {}) =>
  actions.recordSampleRun(id, mode, { at: Date.now(), ...options });
export const recordAttempt = (id, mode, outcome) => recordLearningAttempt(id, mode, outcome);
export const recordProblemReview = (id, passed, at = Date.now()) =>
  actions.recordProblemReview(id, passed, at);
export const flushDrafts = () => store.flushDrafts(actions.saveDraftBatch);

export async function loadSubmission(problemId, id) {
  // 先查当前浏览器刚提交的内容，断网或同步未完成时也能回看。
  const local = getSubmission(problemId, id);
  if (local || !user) return local;
  try {
    return await api('submission?' + new URLSearchParams({ account: user.id, problem: problemId, id }));
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

export async function exportBackup(includeCode) {
  if (!user || !includeCode) return store.exportAll({ includeCode });
  await syncRecords();
  return api('backup?account=' + user.id);
}

export function importAll(payload, options = {}) {
  const result = actions.importAll(payload, options);
  if (!result.ok) throw result.error;
  return result;
}

export async function initAccounts() {
  const session = await api('session');
  accountsAvailable = Boolean(session);
  if (!session) return;
  user = session.user;
  if (user) {
    revision = session.revision;
    loadEntries(session.entries);
    pending = restorePending();
    if (pending.length) {
      revision = -1;
      lastOrder = pending.at(-1).order;
      await syncRecords().catch(replayPending);
    }
    const saveBeforeLeaving = () => {
      if (switching) return;
      flushDrafts();
      syncRecords().catch(() => {});
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) saveBeforeLeaving();
    });
    window.addEventListener('pagehide', saveBeforeLeaving);
  } else {
    bindAnonymousStorage();
  }
  window.addEventListener('online', () => syncRecords().catch(() => {}));
  window.addEventListener('storage', event => {
    if (event.key === changeKey) location.reload();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });
}

export async function changeAccount(path, credentials = {}, copyGuest = false, redirectHash = '') {
  const result = flushDrafts();
  if (!result.ok) throw result.error;
  await syncRecords();
  const data = path === 'logout' ? { account: user.id } : { ...credentials };
  if (path === 'register' && !user && copyGuest) {
    store.bindRecordStorage(null);
    try {
      data.backup = store.exportAll();
    } finally {
      bindAnonymousStorage();
    }
  }
  let resultAccount;
  try {
    resultAccount = (await api(path, data))?.user;
  } catch (error) {
    if (path !== 'logout' || ![401, 409].includes(error.status)) throw error;
  }
  switching = true;
  try {
    localStorage.setItem(changeKey, crypto.randomUUID());
  } catch {
    /* 同步接口也会核对当前账号。 */
  }
  const next =
    typeof redirectHash === 'string' && redirectHash.startsWith('#/')
      ? redirectHash
      : path === 'logout'
        ? '#/'
        : '';
  if (!user && resultAccount && next.startsWith('#/problem/')) {
    // 游客点题后登录，只带入刚选中的题单顺序，不改写账号的筛选偏好。
    try {
      const key = 'hot100_list_queue';
      const list = sessionStorage.getItem(key);
      if (list) sessionStorage.setItem(sessionKey(key, resultAccount), list);
      sessionStorage.removeItem(key);
    } catch {
      /* 无会话存储时按账号的默认题单打开。 */
    }
  }
  if (next) location.hash = next;
  location.reload();
}

export async function changePassword(oldPassword, newPassword) {
  if (!user) throw new Error('请先登录');
  return api('password', { account: user.id, oldPassword, newPassword });
}
