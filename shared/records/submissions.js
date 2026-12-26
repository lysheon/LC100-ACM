import { JUDGE_LIMITS } from '../judge-contract.js';
import { LANG_LABEL, isNodeLanguage } from '../languages.js';
import { byteLength, readJson } from './storage.js';

// 源码单独保存。学习记录只携带索引和判题摘要，普通账号同步无需加载历史代码。
export const SUBMISSION_PREFIX = 'hot100_submission_v1:';
const idPattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const statuses = ['pass', 'wrongAnswer', 'runtimeError', 'compileError', 'timeout'];
const MAX_FAILURE_TEXT = 2048;

export function submissionKey(problemId, id) {
  if (!Number.isSafeInteger(problemId) || problemId <= 0 || typeof id !== 'string' || !idPattern.test(id))
    throw new Error('提交标识无效');
  return SUBMISSION_PREFIX + problemId + ':' + id;
}

export function getSubmission(problemId, id) {
  return readJson(submissionKey(problemId, id), null);
}

export function submissionMeta(value, { mode, lang, outcome }) {
  if (
    !value ||
    !statuses.includes(value.status) ||
    typeof lang !== 'string' ||
    !Object.hasOwn(LANG_LABEL, lang) ||
    !['core', 'acm'].includes(mode) ||
    !['pass', 'fail', 'error'].includes(outcome)
  )
    throw new Error('提交信息无效');
  const { id, status, passed, total, timeMs } = value;
  if (
    typeof id !== 'string' ||
    !idPattern.test(id) ||
    (outcome === 'pass') !== (status === 'pass') ||
    !Number.isSafeInteger(total) ||
    total < 0 ||
    !Number.isSafeInteger(passed) ||
    passed < 0 ||
    passed > total ||
    (timeMs != null && (!Number.isFinite(timeMs) || timeMs < 0))
  )
    throw new Error('提交结果无效');
  return {
    id,
    status,
    passed,
    total,
    ...(timeMs != null ? { timeMs } : {}),
    ...(mode === 'acm' && isNodeLanguage(lang) && value.legacyInput === true ? { legacyInput: true } : {}),
    ...(value.exam === true ? { exam: true } : {}),
  };
}

export function submissionDetail(value, meta) {
  if (typeof value?.code !== 'string' || byteLength(value.code) > JUDGE_LIMITS.codeBytes)
    throw new Error('提交代码格式或大小无效');
  const detail = { code: value.code };
  if (meta.status === 'pass') return detail;
  if (Number.isSafeInteger(value.errorLine) && value.errorLine > 0) detail.errorLine = value.errorLine;
  // 考试提交不保存隐藏用例和对应的运行输出。
  const fields = meta.exam
    ? meta.status === 'compileError'
      ? ['error']
      : []
    : ['error', 'input', 'expected', 'actual'];
  for (const key of fields) {
    const text = value[key];
    if (typeof text === 'string')
      detail[key] =
        text.length <= MAX_FAILURE_TEXT ? text : text.slice(0, MAX_FAILURE_TEXT) + '\n…（已截断）';
  }
  return detail;
}

export function indexedSubmissions(learning) {
  const result = new Map();
  for (const [pid, problem] of Object.entries(learning?.problems || {})) {
    for (const entry of problem.history || []) {
      if (!entry.submission) continue;
      const meta = submissionMeta(entry.submission, entry);
      const key = submissionKey(Number(pid), meta.id);
      if (result.has(key)) throw new Error('重复的提交标识');
      result.set(key, meta);
    }
  }
  return result;
}
