import { emptyLearningState, migrateLegacyLearning, normalizeLearningState } from './learning.js';
import {
  PROGRESS_KEY,
  LEGACY_DRAFTS_KEY,
  MISTAKES_KEY,
  LEARNING_KEY,
  LANG_KEY,
  THEME_KEY,
  LIST_VIEW_KEY,
  COLLAPSED_GROUPS_KEY,
  EDITOR_HEIGHT_KEY,
  CUSTOM_INPUTS_KEY,
  LIST_FILTERS_KEY,
  ONBOARDING_DISMISSED_KEY,
  LIST_VIEWS,
  MIN_EDITOR_HEIGHT,
  MAX_EDITOR_HEIGHT,
  BACKUP_VERSION,
  MAX_BACKUP_BYTES,
  MAX_DRAFT_BYTES,
  MAX_CUSTOM_INPUT_BYTES,
  LIST_FILTER_FIELDS,
} from './keys.js';
import { byteLength, parseJson, writeJson, listNamespace, transact, serialize } from './storage.js';
import {
  getLangPref,
  getThemePref,
  getListView,
  getCollapsedGroups,
  getEditorHeight,
  normalizeListFilters,
  getListFilters,
  getOnboardingDismissed,
} from './preferences.js';
import { getProgress, collectAssistMap, attachAssistMap, getLearningState, getMistakes } from './progress.js';
import { draftId, draftKeyFromId, collectDrafts } from './drafts.js';
import { normalizeCustomInputEntry, readCustomInputs, evictCustomInputs } from './custom-input.js';

export function exportAll() {
  const draftResult = collectDrafts();
  if (!draftResult.ok) throw draftResult.error;
  const payload = {
    app: 'hot100',
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      preferences: {
        lang: getLangPref(),
        theme: getThemePref(),
        listView: getListView(),
        collapsedGroups: getCollapsedGroups(),
        editorHeight: getEditorHeight(),
        listFilters: getListFilters(),
        onboardingDismissed: getOnboardingDismissed(),
      },
      progress: getProgress(),
      mistakes: getMistakes(),
      learning: getLearningState(),
      drafts: draftResult.drafts,
      customInputs: readCustomInputs(),
    },
  };
  validateSize(payload);
  return payload;
}

function exactKeys(value, allowed) {
  return (
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).every(key => allowed.includes(key)) &&
    allowed.every(key => Object.hasOwn(value, key))
  );
}

function validateSize(payload) {
  let raw;
  try {
    raw = JSON.stringify(payload);
  } catch {
    throw new Error('备份无法序列化');
  }
  if (byteLength(raw) > MAX_BACKUP_BYTES) throw new Error('备份超过 5 MiB 限制');
}

function v2Changes(payload) {
  if (
    !exactKeys(payload, ['app', 'version', 'exportedAt', 'data']) ||
    payload.app !== 'hot100' ||
    payload.version !== 2 ||
    typeof payload.exportedAt !== 'string'
  ) {
    throw new Error('version 2 备份格式不正确');
  }
  const data = payload.data;
  const dataKeys = ['preferences', 'progress', 'mistakes', 'learning', 'drafts'];
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    !dataKeys.every(key => Object.hasOwn(data, key)) ||
    Object.keys(data).some(key => !dataKeys.includes(key) && key !== 'customInputs')
  ) {
    throw new Error('version 2 data schema 不正确');
  }
  const preferences = data.preferences;
  const preferenceKeys = [
    'lang',
    'theme',
    'listView',
    'collapsedGroups',
    'editorHeight',
    'listFilters',
    'onboardingDismissed',
  ];
  if (
    !preferences ||
    typeof preferences !== 'object' ||
    Array.isArray(preferences) ||
    !Object.hasOwn(preferences, 'lang') ||
    !Object.hasOwn(preferences, 'theme') ||
    Object.keys(preferences).some(key => !preferenceKeys.includes(key)) ||
    typeof preferences.lang !== 'string' ||
    typeof preferences.theme !== 'string'
  ) {
    throw new Error('偏好设置格式不正确');
  }
  if (preferences.listView !== undefined && !LIST_VIEWS.includes(preferences.listView))
    throw new Error('列表视图格式不正确');
  if (
    preferences.collapsedGroups !== undefined &&
    (!Array.isArray(preferences.collapsedGroups) ||
      preferences.collapsedGroups.some(group => typeof group !== 'string'))
  ) {
    throw new Error('折叠分组格式不正确');
  }
  if (
    preferences.editorHeight !== undefined &&
    (!Number.isFinite(preferences.editorHeight) ||
      preferences.editorHeight < MIN_EDITOR_HEIGHT ||
      preferences.editorHeight > MAX_EDITOR_HEIGHT)
  ) {
    throw new Error('编辑器高度格式不正确');
  }
  if (preferences.listFilters !== undefined) {
    const filters = preferences.listFilters;
    if (
      !filters ||
      typeof filters !== 'object' ||
      Array.isArray(filters) ||
      (filters.company !== undefined && typeof filters.company !== 'string') ||
      LIST_FILTER_FIELDS.some(field => typeof filters[field] !== 'string')
    ) {
      throw new Error('列表筛选格式不正确');
    }
  }
  if (preferences.onboardingDismissed !== undefined && typeof preferences.onboardingDismissed !== 'boolean') {
    throw new Error('新手引导偏好格式不正确');
  }
  for (const field of ['progress', 'mistakes', 'drafts']) {
    if (!data[field] || typeof data[field] !== 'object' || Array.isArray(data[field]))
      throw new Error(`${field} 格式不正确`);
  }
  if (
    !data.learning ||
    data.learning.version !== 2 ||
    !data.learning.problems ||
    typeof data.learning.problems !== 'object'
  )
    throw new Error('learning 格式不正确');
  const changes = [
    [LANG_KEY, preferences.lang],
    [THEME_KEY, preferences.theme],
    [PROGRESS_KEY, serialize(data.progress)],
    [MISTAKES_KEY, serialize(data.mistakes)],
    [
      LEARNING_KEY,
      serialize(attachAssistMap(normalizeLearningState(data.learning), collectAssistMap(data.learning))),
    ],
  ];
  if (preferences.listView !== undefined) changes.push([LIST_VIEW_KEY, preferences.listView]);
  if (preferences.collapsedGroups !== undefined)
    changes.push([COLLAPSED_GROUPS_KEY, serialize([...new Set(preferences.collapsedGroups)])]);
  if (preferences.editorHeight !== undefined)
    changes.push([EDITOR_HEIGHT_KEY, String(preferences.editorHeight)]);
  if (preferences.listFilters !== undefined)
    changes.push([LIST_FILTERS_KEY, serialize(normalizeListFilters(preferences.listFilters))]);
  if (preferences.onboardingDismissed !== undefined)
    changes.push([ONBOARDING_DISMISSED_KEY, preferences.onboardingDismissed ? 'true' : 'false']);
  for (const [id, code] of Object.entries(data.drafts)) {
    if (typeof code !== 'string' || byteLength(code) > MAX_DRAFT_BYTES)
      throw new Error(`草稿 ${id} 格式无效或超过限制`);
    let tuple;
    try {
      tuple = JSON.parse(id);
    } catch {
      throw new Error(`草稿标识 ${id} 无效`);
    }
    if (!Array.isArray(tuple) || tuple.length !== 3 || tuple.some(value => typeof value !== 'string'))
      throw new Error(`草稿标识 ${id} 无效`);
    changes.push([draftKeyFromId(id), code]);
  }
  if (data.customInputs !== undefined) {
    if (!data.customInputs || typeof data.customInputs !== 'object' || Array.isArray(data.customInputs))
      throw new Error('自定义输入格式不正确');
    const entries = {};
    for (const [id, entry] of Object.entries(data.customInputs)) {
      const normalized = normalizeCustomInputEntry(entry);
      if (!normalized || byteLength(normalized.text) > MAX_CUSTOM_INPUT_BYTES)
        throw new Error(`自定义输入 ${id} 格式无效或超过限制`);
      entries[id] = normalized;
    }
    changes.push([CUSTOM_INPUTS_KEY, serialize(evictCustomInputs(entries))]);
  }
  return changes;
}

function v1Changes(payload) {
  if (
    !payload ||
    payload.app !== 'hot100' ||
    payload.version !== 1 ||
    !payload.data ||
    typeof payload.data !== 'object' ||
    Array.isArray(payload.data)
  )
    throw new Error('version 1 备份格式不正确');
  const allowedKeys = new Set([
    PROGRESS_KEY,
    LEGACY_DRAFTS_KEY,
    MISTAKES_KEY,
    LANG_KEY,
    THEME_KEY,
    LIST_VIEW_KEY,
    COLLAPSED_GROUPS_KEY,
    EDITOR_HEIGHT_KEY,
  ]);
  const changes = [];
  for (const [key, value] of Object.entries(payload.data)) {
    if (!allowedKeys.has(key) || typeof value !== 'string')
      throw new Error(`version 1 数据项 ${key} 不在导入白名单中`);
    if (key === LIST_VIEW_KEY) {
      if (!LIST_VIEWS.includes(value)) throw new Error('version 1 列表视图格式不正确');
      changes.push([key, value]);
      continue;
    }
    if (key === COLLAPSED_GROUPS_KEY) {
      const groups = parseJson(value, null);
      if (!Array.isArray(groups) || groups.some(group => typeof group !== 'string'))
        throw new Error('version 1 折叠分组格式不正确');
      changes.push([key, serialize([...new Set(groups)])]);
      continue;
    }
    if (key === EDITOR_HEIGHT_KEY) {
      const height = Number(value);
      if (
        !Number.isFinite(height) ||
        value.trim() === '' ||
        height < MIN_EDITOR_HEIGHT ||
        height > MAX_EDITOR_HEIGHT
      )
        throw new Error('version 1 编辑器高度格式不正确');
      changes.push([key, String(height)]);
      continue;
    }
    if (key !== LEGACY_DRAFTS_KEY) {
      changes.push([key, value]);
      continue;
    }
    const drafts = parseJson(value, null);
    if (!drafts || typeof drafts !== 'object' || Array.isArray(drafts))
      throw new Error('version 1 草稿格式不正确');
    for (const [legacyId, code] of Object.entries(drafts)) {
      if (typeof code !== 'string' || byteLength(code) > MAX_DRAFT_BYTES)
        throw new Error(`草稿 ${legacyId} 格式无效或超过限制`);
      const parts = legacyId.split(':');
      if (parts.length < 3) throw new Error(`草稿标识 ${legacyId} 无效`);
      const lang = parts.pop();
      const mode = parts.pop();
      changes.push([draftKeyFromId(draftId(parts.join(':'), mode, lang)), code]);
    }
    changes.push([LEGACY_DRAFTS_KEY, null]);
  }
  if (PROGRESS_KEY in payload.data || MISTAKES_KEY in payload.data) {
    const progress = parseJson(payload.data[PROGRESS_KEY] ?? null, {});
    const mistakes = parseJson(payload.data[MISTAKES_KEY] ?? null, {});
    if (!progress || typeof progress !== 'object' || !mistakes || typeof mistakes !== 'object')
      throw new Error('version 1 学习数据格式不正确');
    changes.push([LEARNING_KEY, serialize(migrateLegacyLearning(progress, mistakes))]);
  }
  return changes;
}

export function importAll(payload, { mode = 'merge' } = {}) {
  if (mode !== 'merge' && mode !== 'replace') throw new Error('导入模式必须是 merge 或 replace');
  validateSize(payload);
  const incoming = payload?.version === 2 ? v2Changes(payload) : v1Changes(payload);
  const incomingMap = new Map(incoming);
  const changes = [];
  if (mode === 'replace') {
    const current = listNamespace();
    if (!current.ok) throw current.error;
    for (const key of Object.keys(current.entries)) if (!incomingMap.has(key)) changes.push([key, null]);
  }
  changes.push(...incoming);
  const result = transact(changes);
  if (!result.ok) {
    const error = new Error(`导入失败：${result.error.message}`);
    error.cause = result.error;
    error.rolledBack = result.rolledBack;
    throw error;
  }
  return { ok: true, imported: incoming.length, mode };
}

export function resetLearningState() {
  return writeJson(LEARNING_KEY, emptyLearningState());
}
