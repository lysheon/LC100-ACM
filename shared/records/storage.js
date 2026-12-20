import { NAMESPACE } from './keys.js';

const encoder = new TextEncoder();

let recordStorage;

export function bindRecordStorage(storage) {
  recordStorage = storage;
}

function storage() {
  return recordStorage ?? globalThis.localStorage;
}

function byteLength(value) {
  return encoder.encode(value).byteLength;
}

function storageError(error, operation, key) {
  return { ok: false, error: error instanceof Error ? error : new Error(String(error)), operation, key };
}

function readRaw(key) {
  try {
    return { ok: true, value: storage().getItem(key) };
  } catch (error) {
    return storageError(error, 'read', key);
  }
}

function writeRaw(key, value) {
  try {
    storage().setItem(key, value);
    if (storage().getItem(key) !== value) throw new Error('存储回读校验失败');
    return { ok: true };
  } catch (error) {
    return storageError(error, 'write', key);
  }
}

function removeRaw(key) {
  try {
    storage().removeItem(key);
    if (storage().getItem(key) !== null) throw new Error('删除回读校验失败');
    return { ok: true };
  } catch (error) {
    return storageError(error, 'remove', key);
  }
}

function parseJson(raw, fallback) {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function readJson(key, fallback) {
  const result = readRaw(key);
  return result.ok ? parseJson(result.value, fallback) : fallback;
}

function writeJson(key, value) {
  let serialized;
  try {
    serialized = JSON.stringify(value);
  } catch (error) {
    return storageError(error, 'serialize', key);
  }
  return writeRaw(key, serialized);
}

function listNamespace() {
  const entries = {};
  try {
    if (recordStorage) return { ok: true, entries: Object.fromEntries(recordStorage.entries()) };
    for (let i = 0; i < storage().length; i++) {
      const key = storage().key(i);
      if (key && key.startsWith(NAMESPACE)) entries[key] = storage().getItem(key);
    }
    return { ok: true, entries };
  } catch (error) {
    return storageError(error, 'list', NAMESPACE);
  }
}

function transact(changes) {
  const original = new Map();
  for (const [key] of changes) {
    if (original.has(key)) continue;
    const read = readRaw(key);
    if (!read.ok) return read;
    original.set(key, read.value);
  }
  for (const [key, value] of changes) {
    const result = value === null ? removeRaw(key) : writeRaw(key, value);
    if (!result.ok) {
      let rollbackError;
      for (const [changedKey, previous] of original) {
        const rollback = previous === null ? removeRaw(changedKey) : writeRaw(changedKey, previous);
        if (!rollback.ok) rollbackError = rollback.error;
      }
      return { ...result, rolledBack: !rollbackError, rollbackError };
    }
  }
  return { ok: true };
}

function serialize(value) {
  return JSON.stringify(value);
}

export {
  byteLength,
  storageError,
  readRaw,
  writeRaw,
  removeRaw,
  parseJson,
  readJson,
  writeJson,
  listNamespace,
  transact,
  serialize,
};
