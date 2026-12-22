import { PY_PREAMBLE } from './nodes.js';
import { PY_CORE_SCOPE, PY_ERROR_HELPER } from './source.js';

const PY_DEBUG_HARNESS =
  PY_ERROR_HELPER +
  PY_CORE_SCOPE +
  PY_PREAMBLE +
  `
import json, sys, io, types

def __repr_val(v, depth=0):
    if depth > 2:
        return '...'
    if v is None or isinstance(v, (bool, int, float)):
        return repr(v)
    if isinstance(v, str):
        return repr(v if len(v) <= 60 else v[:57] + '...')
    if isinstance(v, ListNode):
        arr, cur, seen = [], v, set()
        while cur is not None and len(arr) < 12:
            if id(cur) in seen:
                arr.append('↻')
                break
            seen.add(id(cur))
            arr.append(str(cur.val))
            cur = cur.next
        if cur is not None and id(cur) not in seen:
            arr.append('...')
        return 'List[' + '->'.join(arr) + ']'
    if isinstance(v, TreeNode):
        return f'TreeNode({v.val})'
    if isinstance(v, (list, tuple)):
        l, r = ('[', ']') if isinstance(v, list) else ('(', ')')
        items = [__repr_val(x, depth + 1) for x in v[:16]]
        if len(v) > 16:
            items.append(f'...+{len(v) - 16}')
        return l + ', '.join(items) + r
    if isinstance(v, set):
        items = [__repr_val(x, depth + 1) for x in list(v)[:12]]
        if len(v) > 12:
            items.append(f'...+{len(v) - 12}')
        return '{' + ', '.join(items) + '}'
    if isinstance(v, dict):
        items = [f'{__repr_val(k, depth + 1)}: {__repr_val(val, depth + 1)}' for k, val in list(v.items())[:12]]
        if len(v) > 12:
            items.append(f'...+{len(v) - 12}')
        return '{' + ', '.join(items) + '}'
    s = repr(v)
    return s if len(s) <= 80 else s[:77] + '...'

def __snap_locals(f_locals):
    out = {}
    for k, v in f_locals.items():
        if k.startswith('__'):
            continue
        if isinstance(v, (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type)):
            continue
        out[k] = __repr_val(v)
    return out

__steps = []
__MAX_STEPS = 800
__truncated = False
__buf = io.StringIO()

def __tracer(frame, event, arg):
    global __truncated
    if frame.f_code.co_filename != '<solution>':
        return None
    if event in ('line', 'return'):
        if len(__steps) >= __MAX_STEPS:
            __truncated = True
            sys.settrace(None)
            return None
        stack = []
        cur = frame
        while cur is not None:
            if cur.f_code.co_filename == '<solution>':
                stack.append(cur.f_code.co_name)
            cur = cur.f_back
        stack.reverse()
        locs = __snap_locals(frame.f_locals)
        if event == 'return' and frame.f_code.co_name != '<module>':
            locs['<return>'] = __repr_val(arg)
        __steps.append({
            'line': frame.f_lineno,
            'func': frame.f_code.co_name,
            'stack': stack,
            'locals': locs,
            'stdout': __buf.getvalue(),
        })
    return __tracer

__dbg_mode = __debug_mode
__cases = json.loads(__tests_json)
__spec = json.loads(__arg_spec_json)
try:
    __code_obj = compile(__user_code, '<solution>', 'exec')
except SyntaxError as e:
    __out = json.dumps({'compileError': '语法错误: ' + str(e), 'errorLine': e.lineno})
else:
    __old_in, __old_out = sys.stdin, sys.stdout
    sys.stdout = __buf
    __err = None
    __err_line = None
    __ret_val = None
    try:
        if __dbg_mode == 'acm':
            sys.stdin = io.StringIO(__cases[0]['input'])
            sys.settrace(__tracer)
            exec(__code_obj, {})
        else:
            __ns = __core_scope()
            exec(__code_obj, __ns)
            __fn = __ns.get(__fname)
            if not callable(__fn):
                raise _JudgeInternalError('未找到函数 ' + str(__fname) + '，请保持函数名不变')
            __args = __build_args(__spec, __cases[0]['args'])
            sys.settrace(__tracer)
            __ret_val = __repr_val(__fn(*__args))
    except Exception as e:
        __msg, __etype, __eline = __format_error(e)
        __err = __msg
        __err_line = __eline
    finally:
        sys.settrace(None)
        sys.stdin, sys.stdout = __old_in, __old_out
    __out = json.dumps({
        'steps': __steps,
        'truncated': __truncated,
        'stdout': __buf.getvalue(),
        'result': __ret_val,
        'error': __err,
        'errorLine': __err_line,
    })
__out
`;

// Python 轻量语法检查（编辑器实时波浪线用，只编译不执行）

export { PY_DEBUG_HARNESS };
