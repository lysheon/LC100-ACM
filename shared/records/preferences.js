import {
  LANG_KEY,
  THEME_KEY,
  LIST_VIEW_KEY,
  COLLAPSED_GROUPS_KEY,
  EDITOR_HEIGHT_KEY,
  LIST_FILTERS_KEY,
  ONBOARDING_DISMISSED_KEY,
  ASSISTANT_KEY,
  DEFAULT_LIST_VIEW,
  LIST_VIEWS,
  DEFAULT_EDITOR_HEIGHT,
  MIN_EDITOR_HEIGHT,
  MAX_EDITOR_HEIGHT,
  LIST_FILTER_FIELDS,
} from './keys.js';
import { storageError, readRaw, writeRaw, readJson, writeJson } from './storage.js';

export function getLangPref() {
  const result = readRaw(LANG_KEY);
  return result.ok && result.value ? result.value : 'python';
}

export function setLangPref(lang) {
  return writeRaw(LANG_KEY, String(lang));
}

export function getThemePref() {
  const result = readRaw(THEME_KEY);
  return result.ok && result.value ? result.value : 'light';
}

export function setThemePref(theme) {
  return writeRaw(THEME_KEY, String(theme));
}

function invalidPreference(key, message) {
  return storageError(new TypeError(message), 'validate', key);
}

export function getListView() {
  const result = readRaw(LIST_VIEW_KEY);
  return result.ok && LIST_VIEWS.includes(result.value) ? result.value : DEFAULT_LIST_VIEW;
}

export function setListView(view) {
  if (!LIST_VIEWS.includes(view))
    return invalidPreference(LIST_VIEW_KEY, `列表视图必须是 ${LIST_VIEWS.join('、')} 之一`);
  return writeRaw(LIST_VIEW_KEY, view);
}

export function getCollapsedGroups() {
  const groups = readJson(COLLAPSED_GROUPS_KEY, []);
  if (!Array.isArray(groups) || groups.some(group => typeof group !== 'string')) return [];
  return [...new Set(groups)];
}

export function setCollapsedGroups(groups) {
  if (!Array.isArray(groups) || groups.some(group => typeof group !== 'string')) {
    return invalidPreference(COLLAPSED_GROUPS_KEY, '折叠分组必须是字符串数组');
  }
  return writeJson(COLLAPSED_GROUPS_KEY, [...new Set(groups)]);
}

// AI 助手（OpenAI 兼容）配置。apiKey 敏感：不进入 exportAll 备份字段。
const DEFAULT_ASSISTANT_CONFIG = { preset: 'moonshot', baseUrl: '', apiKey: '', model: '', pinned: false };

export function getAssistantConfig() {
  const cfg = readJson(ASSISTANT_KEY, null);
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) return { ...DEFAULT_ASSISTANT_CONFIG };
  return {
    preset: typeof cfg.preset === 'string' ? cfg.preset : DEFAULT_ASSISTANT_CONFIG.preset,
    baseUrl: typeof cfg.baseUrl === 'string' ? cfg.baseUrl : '',
    apiKey: typeof cfg.apiKey === 'string' ? cfg.apiKey : '',
    model: typeof cfg.model === 'string' ? cfg.model : '',
    pinned: cfg.pinned === true,
  };
}

export function setAssistantConfig(cfg) {
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
    return invalidPreference(ASSISTANT_KEY, '助手配置必须是对象');
  }
  const { preset, baseUrl, apiKey, model } = cfg;
  const pinned = cfg.pinned === true;
  if (typeof preset !== 'string' || preset.length > 40)
    return invalidPreference(ASSISTANT_KEY, '助手预设格式不正确');
  if (typeof baseUrl !== 'string' || baseUrl.length > 200)
    return invalidPreference(ASSISTANT_KEY, '助手接口地址格式不正确');
  if (baseUrl && !/^https?:\/\/\S+$/.test(baseUrl))
    return invalidPreference(ASSISTANT_KEY, '助手接口地址必须是 http(s) URL');
  if (typeof apiKey !== 'string' || apiKey.length > 500)
    return invalidPreference(ASSISTANT_KEY, '助手 API Key 格式不正确');
  if (typeof model !== 'string' || model.length > 200)
    return invalidPreference(ASSISTANT_KEY, '助手模型名格式不正确');
  return writeJson(ASSISTANT_KEY, { preset, baseUrl: baseUrl.replace(/\/+$/, ''), apiKey, model, pinned });
}

export function getEditorHeight() {
  const result = readRaw(EDITOR_HEIGHT_KEY);
  if (!result.ok || result.value === null || result.value.trim() === '') return DEFAULT_EDITOR_HEIGHT;
  const height = Number(result.value);
  return Number.isFinite(height) && height >= MIN_EDITOR_HEIGHT && height <= MAX_EDITOR_HEIGHT
    ? height
    : DEFAULT_EDITOR_HEIGHT;
}

export function setEditorHeight(height) {
  if (!Number.isFinite(height) || height < MIN_EDITOR_HEIGHT || height > MAX_EDITOR_HEIGHT) {
    return invalidPreference(
      EDITOR_HEIGHT_KEY,
      `编辑器高度必须在 ${MIN_EDITOR_HEIGHT}-${MAX_EDITOR_HEIGHT} 之间`,
    );
  }
  return writeRaw(EDITOR_HEIGHT_KEY, String(height));
}

function normalizeListFilters(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const filters = {};
  for (const field of LIST_FILTER_FIELDS)
    filters[field] = typeof source[field] === 'string' ? source[field] : '';
  // 旧版备份和账号没有公司筛选，默认使用 CodeTop 总榜。
  filters.company = typeof source.company === 'string' ? source.company : '0';
  return filters;
}

export function getListFilters() {
  return normalizeListFilters(readJson(LIST_FILTERS_KEY, {}));
}

export function setListFilters(filters) {
  return writeJson(LIST_FILTERS_KEY, normalizeListFilters(filters));
}

export function getOnboardingDismissed() {
  const result = readRaw(ONBOARDING_DISMISSED_KEY);
  return result.ok && result.value === 'true';
}

export function setOnboardingDismissed(value) {
  return writeRaw(ONBOARDING_DISMISSED_KEY, value ? 'true' : 'false');
}

export { invalidPreference, normalizeListFilters };
