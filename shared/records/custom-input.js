import { CUSTOM_INPUTS_KEY, MAX_CUSTOM_INPUT_BYTES, MAX_CUSTOM_INPUTS } from './keys.js';
import { byteLength, readJson, writeJson } from './storage.js';

function customInputId(problemId, mode) {
  return JSON.stringify([String(problemId), String(mode)]);
}

function normalizeCustomInputEntry(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
  if (typeof entry.text !== 'string' || !Number.isFinite(entry.at) || entry.at < 0) return null;
  return { text: entry.text, at: entry.at };
}

function readCustomInputs() {
  const raw = readJson(CUSTOM_INPUTS_KEY, {});
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const entries = {};
  for (const [id, entry] of Object.entries(raw)) {
    const normalized = normalizeCustomInputEntry(entry);
    if (normalized) entries[id] = normalized;
  }
  return entries;
}

function evictCustomInputs(entries) {
  const ids = Object.keys(entries);
  if (ids.length <= MAX_CUSTOM_INPUTS) return entries;
  ids.sort((a, b) => entries[a].at - entries[b].at);
  for (const id of ids.slice(0, ids.length - MAX_CUSTOM_INPUTS)) delete entries[id];
  return entries;
}

export function getCustomInput(problemId, mode) {
  const entry = readCustomInputs()[customInputId(problemId, mode)];
  return entry ? entry.text : '';
}

export function saveCustomInput(problemId, mode, text) {
  const value = String(text);
  if (byteLength(value) > MAX_CUSTOM_INPUT_BYTES)
    return { ok: false, error: new Error('自定义输入超过 64 KiB 限制') };
  const entries = readCustomInputs();
  entries[customInputId(problemId, mode)] = { text: value, at: Date.now() };
  return writeJson(CUSTOM_INPUTS_KEY, evictCustomInputs(entries));
}

export { normalizeCustomInputEntry, readCustomInputs, evictCustomInputs };
