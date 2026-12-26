import {
  appendHistory,
  applyLearningAttempt,
  applySampleRun,
  clearLearningMistake,
  migrateLegacyLearning,
  normalizeLearningState,
  setLearningMistake,
  setLearningSummary,
  summaryFromMistake,
} from './learning.js';
import { recordReview, scheduleFirstReview } from './review.js';
import { PROGRESS_KEY, MISTAKES_KEY, LEARNING_KEY } from './keys.js';
import { readJson, readRaw, writeJson, transact, serialize } from './storage.js';
import { submissionKey, submissionMeta, submissionDetail } from './submissions.js';
import { invalidPreference } from './preferences.js';

export function getProgress() {
  const progress = readJson(PROGRESS_KEY, {});
  return progress && typeof progress === 'object' && !Array.isArray(progress) ? progress : {};
}

// 辅助作答状态存放在 learning v2 的 problems[pid].assist。learning.js 的
// normalizeLearningState 会丢弃未知字段，因此所有读写路径都要经过这里的
// 收集/挂载来保留 assist，使其自然随学习状态与 version 2 备份流转。
function normalizeAssist(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (typeof value.assisted !== 'boolean' || typeof value.revealed !== 'boolean') return null;
  if (!Number.isInteger(value.hintLevel) || value.hintLevel < 0 || value.hintLevel > 4) return null;
  return { assisted: value.assisted, hintLevel: value.hintLevel, revealed: value.revealed };
}

function collectAssistMap(source) {
  const map = {};
  const problems = source && source.problems;
  if (!problems || typeof problems !== 'object') return map;
  for (const [id, problem] of Object.entries(problems)) {
    const assist = problem && typeof problem === 'object' ? normalizeAssist(problem.assist) : null;
    if (assist) map[id] = assist;
  }
  return map;
}

function attachAssistMap(state, assistMap) {
  for (const [id, assist] of Object.entries(assistMap)) {
    if (state.problems[id]) state.problems[id].assist = assist;
  }
  return state;
}

function emptyProblemEntry() {
  return {
    modes: { core: { solved: false, attempts: 0 }, acm: { solved: false, attempts: 0 } },
    mastery: null,
    rounds: 0,
    history: [],
    summary: '',
    mistake: null,
    review: null,
  };
}

export function getLearningState() {
  const raw = readJson(LEARNING_KEY, null);
  if (raw && raw.version === 2) return attachAssistMap(normalizeLearningState(raw), collectAssistMap(raw));
  const migrated = migrateLegacyLearning(getProgress(), getMistakes());
  writeJson(LEARNING_KEY, migrated);
  return migrated;
}

// 新接口可区分独立通过和借助通过；旧 recordAttempt 默认按独立作答处理。
export function recordLearningAttempt(
  problemId,
  mode,
  outcome,
  { assisted = false, at = Date.now(), lang, submission } = {},
) {
  const meta = submission && submissionMeta(submission, { lang, mode, outcome });
  const detail = meta && submissionDetail(submission, meta);
  const progress = getProgress();
  const p = (progress[problemId] = progress[problemId] || {});
  const m = (p[mode] = p[mode] || { solved: false, attempts: 0 });
  m.attempts += 1;
  if (outcome === 'pass') m.solved = true;

  let mistakes = getMistakes();
  const current = getLearningState();
  const assistMap = collectAssistMap(current);
  let learning = applyLearningAttempt(current, {
    problemId,
    mode,
    outcome,
    assisted,
    at,
    lang,
    submission: meta,
  });
  if (outcome === 'fail') {
    const existing = mistakes[problemId];
    mistakes[problemId] = existing
      ? { ...existing, fails: (existing.fails || 0) + 1, lastMode: mode }
      : { addedAt: at, fails: 1, lastMode: mode };
    learning = setLearningMistake(learning, problemId, {
      addedAt: existing ? existing.addedAt : at,
      fails: mistakes[problemId].fails,
      lastMode: mode,
    });
    learning.problems[String(problemId)].review ||= scheduleFirstReview(at);
  }
  attachAssistMap(learning, assistMap);
  const changes = [
    [PROGRESS_KEY, serialize(progress)],
    [MISTAKES_KEY, serialize(mistakes)],
    [LEARNING_KEY, serialize(learning)],
  ];
  if (meta) {
    const key = submissionKey(problemId, meta.id);
    if (readRaw(key).value !== null) throw new Error('提交已存在');
    changes.push([key, serialize(detail)]);
  }
  const removed = current.problems[problemId]?.history[0]?.submission;
  if (removed && learning.problems[problemId].history[0]?.submission?.id !== removed.id)
    changes.push([submissionKey(problemId, removed.id), null]);
  return transact(changes);
}

export function recordSampleRun(problemId, mode, { at = Date.now(), lang } = {}) {
  const current = getLearningState();
  const assistMap = collectAssistMap(current);
  const learning = attachAssistMap(applySampleRun(current, { problemId, mode, at, lang }), assistMap);
  return writeJson(LEARNING_KEY, learning);
}

export function recordAttempt(problemId, mode, outcome) {
  return recordLearningAttempt(problemId, mode, outcome);
}

export function problemStatus(problemId, progress = getProgress()) {
  const p = progress[problemId];
  if (!p) return 'none';
  if ((p.core && p.core.solved) || (p.acm && p.acm.solved)) return 'solved';
  if ((p.core && p.core.attempts > 0) || (p.acm && p.acm.attempts > 0)) return 'attempted';
  return 'none';
}

export function getMistakes() {
  const mistakes = readJson(MISTAKES_KEY, {});
  return mistakes && typeof mistakes === 'object' && !Array.isArray(mistakes) ? mistakes : {};
}

export function isMistake(problemId) {
  return Boolean(getMistakes()[problemId]);
}

export function addMistake(problemId) {
  const mistakes = getMistakes();
  if (mistakes[problemId]) return { ok: true, changed: false };
  const at = Date.now();
  mistakes[problemId] = { addedAt: at, fails: 0, lastMode: null };
  const current = getLearningState();
  const learning = setLearningMistake(current, problemId, { addedAt: at, fails: 0, lastMode: null });
  learning.problems[String(problemId)].review ||= scheduleFirstReview(at);
  attachAssistMap(learning, collectAssistMap(current));
  const result = transact([
    [MISTAKES_KEY, serialize(mistakes)],
    [LEARNING_KEY, serialize(learning)],
  ]);
  return result.ok ? { ok: true, changed: true } : result;
}

export function removeMistake(problemId) {
  const mistakes = getMistakes();
  if (!mistakes[problemId]) return { ok: true, changed: false };
  delete mistakes[problemId];
  const current = getLearningState();
  const learning = attachAssistMap(clearLearningMistake(current, problemId), collectAssistMap(current));
  const result = transact([
    [MISTAKES_KEY, serialize(mistakes)],
    [LEARNING_KEY, serialize(learning)],
  ]);
  return result.ok ? { ok: true, changed: true } : result;
}

export function getProblemSummary(problemId) {
  return getLearningState().problems[String(problemId)]?.summary ?? '';
}

export function saveProblemSummary(problemId, text) {
  const learning = getLearningState();
  const updated = attachAssistMap(setLearningSummary(learning, problemId, text), collectAssistMap(learning));
  return writeJson(LEARNING_KEY, updated);
}

// 兼容升级前已写入离线队列的旧操作。
export function updateMistakeDetails(problemId, details) {
  return saveProblemSummary(problemId, summaryFromMistake(details));
}

export function recordProblemReview(problemId, passed, at = Date.now()) {
  const learning = getLearningState();
  const problem = learning.problems[String(problemId)];
  if (!problem) return { ok: false, error: new Error('没有该题的学习记录') };
  problem.review = recordReview(problem.review, Boolean(passed), at);
  appendHistory(problem, { at, type: 'review', outcome: passed ? 'pass' : 'fail' });
  learning.revision += 1;
  return writeJson(LEARNING_KEY, learning);
}

export function getAssistState(problemId) {
  const assist = normalizeAssist(getLearningState().problems[String(problemId)]?.assist);
  return assist || { assisted: false, hintLevel: 0, revealed: false };
}

export function setAssistState(problemId, state) {
  const assist = normalizeAssist(state);
  if (!assist)
    return invalidPreference(
      LEARNING_KEY,
      '辅助状态必须是 {assisted:boolean, hintLevel:0-4, revealed:boolean}',
    );
  const learning = getLearningState();
  const id = String(problemId);
  const problem = learning.problems[id] || (learning.problems[id] = emptyProblemEntry());
  problem.assist = assist;
  learning.revision += 1;
  return writeJson(LEARNING_KEY, learning);
}

export function clearAssistState(problemId) {
  const learning = getLearningState();
  const problem = learning.problems[String(problemId)];
  if (!problem || !problem.assist) return { ok: true, changed: false };
  delete problem.assist;
  learning.revision += 1;
  const result = writeJson(LEARNING_KEY, learning);
  return result.ok ? { ok: true, changed: true } : result;
}

export { collectAssistMap, attachAssistMap };
