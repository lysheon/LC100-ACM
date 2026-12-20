import { cppCoreSource, cppAcmSource, parseCppJudgeOutput } from '../languages/cpp/index.js';
import { PY_CORE_HARNESS, PY_DESIGN_HARNESS, PY_ACM_HARNESS } from '../languages/python/source.js';
import { jsCoreSource, jsDesignSource, jsAcmSource } from '../languages/javascript/source.js';
import { buildVerdict } from './verdict.js';

// 测试专用导出（视图层请勿依赖）
export const __testing = {
  jsCoreSource,
  jsDesignSource,
  jsAcmSource,
  buildVerdict,
  PY_CORE_HARNESS,
  PY_DESIGN_HARNESS,
  PY_ACM_HARNESS,
  cppCoreSource,
  cppAcmSource,
  parseCppJudgeOutput,
};
