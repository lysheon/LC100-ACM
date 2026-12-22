import { JUDGE_LIMITS, quotaError } from '../../../shared/judge-contract.js';
import { PY_PREAMBLE } from './nodes.js';

const PY_ERROR_HELPER = `
import traceback
class _JudgeInternalError(Exception):
    pass
def __error_info(e):
    if isinstance(e, _JudgeInternalError):
        return (None, None)
    __line = None
    for __frame in traceback.extract_tb(e.__traceback__):
        if __frame.filename == '<solution>':
            __line = __frame.lineno
    return (type(e).__name__, __line)
def __format_error(e):
    __etype, __eline = __error_info(e)
    if __etype is None:
        return (str(e), None, None)
    return (__etype + ': ' + str(e), __etype, __eline)
`;

// 在独立的用户命名空间中提供常用工具。保持源码和行号不变，ACM 不调用。
const PY_CORE_SCOPE = `
def __core_scope():
    import array, bisect, collections, functools, heapq, itertools, math, re, typing
    from bisect import bisect_left, bisect_right, insort, insort_left, insort_right
    from collections import Counter, defaultdict, deque, OrderedDict
    from functools import cmp_to_key, lru_cache, reduce
    from heapq import heapify, heappop, heappush, heappushpop, heapreplace, nlargest, nsmallest
    from itertools import accumulate, chain, combinations, permutations, product
    from math import ceil, floor, gcd, inf, sqrt
    from typing import Any, Callable, Deque, Dict, Iterable, List, Optional, Set, Tuple, Union
    cache = getattr(functools, 'cache', lru_cache(None))
    return locals()
`;

const PY_CORE_HARNESS =
  PY_ERROR_HELPER +
  PY_CORE_SCOPE +
  PY_PREAMBLE +
  `
import json, time
__spec = json.loads(__arg_spec_json)
__contract = json.loads(__contract_json)
__cases = json.loads(__tests_json)
try:
    __code_obj = compile(__user_code, '<solution>', 'exec')
except SyntaxError as e:
    __out = json.dumps({'compileError': '语法错误: ' + str(e), 'errorLine': e.lineno})
else:
    __ns = __core_scope()
    try:
        exec(__code_obj, __ns)
    except Exception as e:
        __msg, __etype, __eline = __format_error(e)
        __out = json.dumps({'compileError': __msg, 'errorLine': __eline})
    else:
        __fn = __ns.get(__fname)
        if not callable(__fn):
            __out = json.dumps({'compileError': '未找到函数 ' + __fname + '，请保持函数名不变'})
        else:
            __results = []
            for t in __cases:
                __t0 = time.perf_counter()
                try:
                    __args = __build_args(__spec, t['args'])
                    __before = __contract_before(__args, __contract)
                    __got = __fn(*__args)
                    __contract_error = __contract_after(__args, __got, __contract, __before)
                    if __contract_error:
                        raise _JudgeInternalError(__contract_error)
                    if __result_kind == 'nodeIndex':
                        __got = __node_index(__args[0], __got)
                    elif __result_kind == 'inputTree':
                        __got = __tree_to_array(__args[0])
                    elif __result_kind == 'inputList':
                        __got = __list_to_array(__args[0])
                    elif __result_kind == 'inputArray':
                        __got = __args[0]
                    else:
                        __got = __serialize(__got, __result_kind)
                    __results.append({'ok': True, 'got': __got, 'timeMs': round((time.perf_counter() - __t0) * 1000)})
                except Exception as e:
                    __msg, __etype, __eline = __format_error(e)
                    __results.append({'ok': False, 'error': __msg, 'errorType': __etype, 'errorLine': __eline, 'timeMs': round((time.perf_counter() - __t0) * 1000)})
            __out = json.dumps({'results': __results})
__out
`;

const PY_DESIGN_HARNESS =
  PY_ERROR_HELPER +
  PY_CORE_SCOPE +
  `
import json, time
__cases = json.loads(__tests_json)
try:
    __code_obj = compile(__user_code, '<solution>', 'exec')
except SyntaxError as e:
    __out = json.dumps({'compileError': '语法错误: ' + str(e), 'errorLine': e.lineno})
else:
    __ns = __core_scope()
    try:
        exec(__code_obj, __ns)
    except Exception as e:
        __msg, __etype, __eline = __format_error(e)
        __out = json.dumps({'compileError': __msg, 'errorLine': __eline})
    else:
        __cls = __ns.get(__cname)
        if not callable(__cls):
            __out = json.dumps({'compileError': '未找到类 ' + __cname + '，请保持类名不变'})
        else:
            __results = []
            for t in __cases:
                __t0 = time.perf_counter()
                try:
                    __obj = None
                    __out_ops = []
                    for __op, __params in zip(t['ops'], t['params']):
                        if __op == __cname:
                            __obj = __cls(*__params)
                            __out_ops.append(None)
                        else:
                            __r = getattr(__obj, __op)(*__params)
                            __out_ops.append(None if __r is None else __r)
                    __results.append({'ok': True, 'got': __out_ops, 'timeMs': round((time.perf_counter() - __t0) * 1000)})
                except Exception as e:
                    __msg, __etype, __eline = __format_error(e)
                    __results.append({'ok': False, 'error': __msg, 'errorType': __etype, 'errorLine': __eline, 'timeMs': round((time.perf_counter() - __t0) * 1000)})
            __out = json.dumps({'results': __results})
__out
`;

const PY_ACM_HARNESS =
  PY_ERROR_HELPER +
  `
import json, sys, io, time
class __LimitedOutput(io.StringIO):
    def __init__(self):
        super().__init__()
        self.__bytes = 0
    def write(self, text):
        encoded = len(str(text).encode('utf-8'))
        if self.__bytes + encoded > ${JUDGE_LIMITS.stdoutBytes}:
            raise _JudgeInternalError('${quotaError('stdout', JUDGE_LIMITS.stdoutBytes)}')
        self.__bytes += encoded
        return super().write(text)
__cases = json.loads(__tests_json)
try:
    __code_obj = compile(__user_code, '<solution>', 'exec')
except SyntaxError as e:
    __out = json.dumps({'compileError': '语法错误: ' + str(e), 'errorLine': e.lineno})
else:
    __results = []
    for t in __cases:
        __old_in, __old_out = sys.stdin, sys.stdout
        sys.stdin = io.StringIO(t['input'])
        sys.stdout = __buf = __LimitedOutput()
        __t0 = time.perf_counter()
        try:
            exec(__code_obj, {})
            __results.append({'ok': True, 'stdout': __buf.getvalue(), 'timeMs': round((time.perf_counter() - __t0) * 1000)})
        except Exception as e:
            __msg, __etype, __eline = __format_error(e)
            __results.append({'ok': False, 'stdout': __buf.getvalue(), 'error': __msg, 'errorType': __etype, 'errorLine': __eline, 'timeMs': round((time.perf_counter() - __t0) * 1000)})
        finally:
            sys.stdin, sys.stdout = __old_in, __old_out
    __out = json.dumps({'results': __results})
__out
`;

// Python 断点单步调试（基于 sys.settrace 采集行号、局部变量快照、调用栈与 stdout）

const PY_CHECK_HARNESS = `
import json
try:
    compile(__user_code, '<solution>', 'exec')
    __out = json.dumps({'ok': True})
except SyntaxError as e:
    __out = json.dumps({'ok': False, 'error': str(e), 'line': e.lineno})
except Exception as e:
    __out = json.dumps({'ok': False, 'error': str(e), 'line': getattr(e, 'lineno', None)})
__out
`;

function pyServerSource({ mode, code, fname, argSpecJson, contractJson, resultKind, cname }) {
  const harness = mode === 'acm' ? PY_ACM_HARNESS : cname ? PY_DESIGN_HARNESS : PY_CORE_HARNESS;
  return (
    `import sys\n` +
    `__user_code = ${JSON.stringify(code)}\n` +
    `__tests_json = sys.stdin.read()\n` +
    `__fname = ${JSON.stringify(fname || '')}\n` +
    `__arg_spec_json = ${JSON.stringify(argSpecJson || 'null')}\n` +
    `__contract_json = ${JSON.stringify(contractJson || 'null')}\n` +
    `__result_kind = ${JSON.stringify(resultKind || 'plain')}\n` +
    `__cname = ${cname ? JSON.stringify(cname) : 'None'}\n` +
    harness.replace(/\n__out\s*$/, '\nsys.stdout.write(__out)\n')
  );
}

export {
  PY_ERROR_HELPER,
  PY_CORE_SCOPE,
  PY_CORE_HARNESS,
  PY_DESIGN_HARNESS,
  PY_ACM_HARNESS,
  PY_CHECK_HARNESS,
  pyServerSource,
};
