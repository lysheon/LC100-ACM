import { LEGACY_DRAFTS_KEY, DRAFT_PREFIX, MAX_DRAFT_BYTES } from './keys.js';
import { byteLength, readRaw, writeRaw, removeRaw, parseJson, listNamespace, transact } from './storage.js';

const pendingDrafts = new Map();

function draftId(problemId, mode, lang) {
  return JSON.stringify([String(problemId), String(mode), String(lang)]);
}

function draftKeyFromId(id) {
  return `${DRAFT_PREFIX}${encodeURIComponent(id)}`;
}

function migrateLegacyDrafts() {
  const legacyResult = readRaw(LEGACY_DRAFTS_KEY);
  if (!legacyResult.ok || legacyResult.value === null)
    return legacyResult.ok ? { ok: true, migrated: false } : legacyResult;
  const legacy = parseJson(legacyResult.value, null);
  if (!legacy || typeof legacy !== 'object' || Array.isArray(legacy))
    return { ok: false, error: new Error('旧草稿数据格式无效') };
  const changes = [];
  for (const [id, code] of Object.entries(legacy)) {
    if (typeof code !== 'string') continue;
    const parts = id.split(':');
    if (parts.length < 3) continue;
    const lang = parts.pop();
    const mode = parts.pop();
    const problemId = parts.join(':');
    if (byteLength(code) > MAX_DRAFT_BYTES) return { ok: false, error: new Error(`草稿 ${id} 超过限制`) };
    changes.push([draftKeyFromId(draftId(problemId, mode, lang)), code]);
  }
  changes.push([LEGACY_DRAFTS_KEY, null]);
  const result = transact(changes);
  return result.ok ? { ok: true, migrated: true } : result;
}

export function getDraft(problemId, mode, lang) {
  migrateLegacyDrafts();
  const result = readRaw(draftKeyFromId(draftId(problemId, mode, lang)));
  return result.ok ? result.value : null;
}

export function saveDraft(problemId, mode, lang, code) {
  const value = String(code);
  if (byteLength(value) > MAX_DRAFT_BYTES) return { ok: false, error: new Error('草稿超过 1 MiB 限制') };
  migrateLegacyDrafts();
  return writeRaw(draftKeyFromId(draftId(problemId, mode, lang)), value);
}

export function clearDraft(problemId, mode, lang) {
  pendingDrafts.delete(draftId(problemId, mode, lang));
  migrateLegacyDrafts();
  return removeRaw(draftKeyFromId(draftId(problemId, mode, lang)));
}

// 视图可在输入时暂存，并在 pagehide 中直接调用 flushDrafts。
export function stageDraft(problemId, mode, lang, code) {
  const value = String(code);
  if (byteLength(value) > MAX_DRAFT_BYTES) return { ok: false, error: new Error('草稿超过 1 MiB 限制') };
  const id = draftId(problemId, mode, lang);
  if (!pendingDrafts.has(id) && readRaw(draftKeyFromId(id)).value === value) return { ok: true };
  pendingDrafts.set(id, value);
  return { ok: true };
}

export function saveDraftBatch(drafts) {
  const changes = [];
  for (const [id, code] of drafts) {
    if (typeof id !== 'string' || typeof code !== 'string' || byteLength(code) > MAX_DRAFT_BYTES) {
      return { ok: false, error: new Error('草稿格式或大小无效') };
    }
    changes.push([draftKeyFromId(id), code]);
  }
  const migration = migrateLegacyDrafts();
  return migration.ok ? transact(changes) : migration;
}

export function flushDrafts(save = saveDraftBatch) {
  const drafts = [...pendingDrafts];
  if (!drafts.length) return { ok: true, flushed: 0 };
  const result = save(drafts);
  if (result.ok) pendingDrafts.clear();
  return { ...result, flushed: result.ok ? drafts.length : 0 };
}

function collectDrafts() {
  const migration = migrateLegacyDrafts();
  if (!migration.ok) return migration;
  const result = listNamespace();
  if (!result.ok) return result;
  const drafts = {};
  for (const [key, value] of Object.entries(result.entries)) {
    if (!key.startsWith(DRAFT_PREFIX)) continue;
    let id;
    try {
      id = decodeURIComponent(key.slice(DRAFT_PREFIX.length));
    } catch {
      continue;
    }
    drafts[id] = value;
  }
  return { ok: true, drafts };
}

export { draftId, draftKeyFromId, collectDrafts };
