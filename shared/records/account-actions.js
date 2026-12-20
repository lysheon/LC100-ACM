import * as store from './index.js';
import { LANG_LABEL } from '../languages.js';

// 只开放已有的学习记录操作。服务端在同一个用户事务内重放，跨标签提交也会累加。
export const actionNames = [
  'recordLearningAttempt',
  'recordSampleRun',
  'addMistake',
  'removeMistake',
  'recordProblemReview',
  'updateMistakeDetails',
  'saveProblemSummary',
  'setAssistState',
  'clearAssistState',
  'saveDraft',
  'clearDraft',
  'saveDraftBatch',
  'saveCustomInput',
  'setLangPref',
  'setThemePref',
  'setListView',
  'setCollapsedGroups',
  'setEditorHeight',
  'setListFilters',
  'setOnboardingDismissed',
  'importAll',
];
const problemActions = new Set([
  'recordLearningAttempt',
  'recordSampleRun',
  'addMistake',
  'removeMistake',
  'recordProblemReview',
  'updateMistakeDetails',
  'saveProblemSummary',
  'setAssistState',
  'clearAssistState',
  'saveCustomInput',
]);

export function applyAction(name, args) {
  if (!actionNames.includes(name) || !Array.isArray(args) || args.length > 5)
    throw new Error('刷题记录操作无效');
  if (problemActions.has(name) && (!Number.isSafeInteger(args[0]) || args[0] <= 0))
    throw new Error('题号无效');
  if (
    name === 'recordLearningAttempt' &&
    (!['core', 'acm'].includes(args[1]) || !['pass', 'fail', 'error'].includes(args[2]))
  ) {
    throw new Error('做题结果无效');
  }
  if (name === 'recordSampleRun' && !['core', 'acm'].includes(args[1])) {
    throw new Error('运行模式无效');
  }
  if (name === 'setThemePref' && !['light', 'dark'].includes(args[0])) throw new Error('主题无效');
  if (name === 'setLangPref' && (typeof args[0] !== 'string' || !Object.hasOwn(LANG_LABEL, args[0])))
    throw new Error('语言无效');
  const result = store[name](...args);
  if (!result.ok) throw result.error || new Error('保存刷题记录失败');
  return result;
}
