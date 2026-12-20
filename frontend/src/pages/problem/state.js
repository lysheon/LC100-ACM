import { LANG_LABEL } from '../../../../shared/languages.js';
import { sessionKey, getLangPref, getAssistState } from '../../services/account.js';
export function referenceLang(lang) {
  if (lang === 'typescript') return 'javascript';
  return ['javascript', 'cpp'].includes(lang) ? lang : 'python';
}

export const JUDGE_MODE_KEY = 'hot100_judge_mode_v1';
export function getJudgeMode() {
  try {
    return localStorage.getItem(JUDGE_MODE_KEY) === 'exam' ? 'exam' : 'practice';
  } catch {
    return 'practice';
  }
}
export function setJudgeModePref(mode) {
  try {
    localStorage.setItem(JUDGE_MODE_KEY, mode === 'exam' ? 'exam' : 'practice');
  } catch {}
}

export function createState(problem) {
  const savedAssist = getAssistState(problem.id);
  const preferred = getLangPref();
  const initialLang = Object.hasOwn(LANG_LABEL, preferred) ? preferred : 'python';
  const modeKey = sessionKey('hot100_code_mode_v1');
  let initialMode = 'core';
  try {
    if (sessionStorage.getItem(modeKey) === 'acm') initialMode = 'acm';
  } catch {}
  const state = {
    mode: initialMode,
    lang: initialLang,
    tab: 'desc',
    consoleTab: 'result', // result | input | history | debug
    consoleCollapsed: false,
    judgeMode: getJudgeMode(), // practice | exam
    solLang: referenceLang(initialLang),
    solMode: initialMode,
    solCollapseOpen: false,
    mobileTab: 'problem',
    revealed: savedAssist.revealed,
    hintLevel: savedAssist.hintLevel,
    assisted: savedAssist.assisted,
    approachIdx: -1,
    running: false,
  };
  return { state, modeKey };
}
export function createSession() {
  return {
    lastSubmission: null,
    lastCustomRun: null,
    editor: null,
    draftTarget: undefined,
    draftTimer: null,
    replacingDraft: false,
    syntaxTimer: null,
    customInputTimer: null,
    disposed: false,
    runToken: 0,
    customToken: 0,
    debugToken: 0,
    syntaxToken: 0,
    routeAtMount: location.hash,
  };
}
