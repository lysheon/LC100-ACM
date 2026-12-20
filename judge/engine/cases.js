import { JUDGE_LIMITS, quotaError } from '../../shared/judge-contract.js';
import { signature } from './signature.js';

// 普通数组按长度和元素传递，字符串按 UTF-8 字节数组传递。用户自测数据不拼入源码。
const encoder = new TextEncoder();

function integer(n) {
  if (!Number.isInteger(n) || n < -2147483648 || n > 2147483647) throw new Error('应为 32 位整数');
  return n;
}

function array(value) {
  if (!Array.isArray(value)) throw new Error('应为数组');
  return value;
}

function encode(out, type, value) {
  if (type === 'number') {
    out.push(integer(value));
  } else if (type === 'string') {
    if (typeof value !== 'string') throw new Error('应为字符串');
    const bytes = encoder.encode(value);
    out.push(bytes.length);
    for (const byte of bytes) out.push(byte);
  } else if (type === 'character[]') {
    if (!array(value).every(c => typeof c === 'string' && [...c].length === 1))
      throw new Error('应为单字符数组');
    encode(out, 'string', value.join(''));
  } else if (type.endsWith('[]')) {
    out.push(array(value).length);
    for (const item of value) encode(out, type.slice(0, -2), item);
  } else {
    throw new Error('未知参数类型 ' + type);
  }
}

export function designCase(problem, input) {
  if (!Array.isArray(input) || input.length !== 2) throw new Error('设计题需要 [操作列表, 参数列表]');
  const [ops, params] = input;
  const { methods } = signature(problem);
  if (!array(ops).length || ops.length !== array(params).length || ops[0] !== problem.className) {
    throw new Error(`操作和参数需一一对应，首个操作应为 ${problem.className}`);
  }
  for (let i = 0; i < ops.length; i++) {
    const method = methods.find(m => m.name === ops[i]);
    if (!method || (i > 0 && method === methods[0])) throw new Error('第 ' + (i + 1) + ' 个操作无效');
    if (array(params[i]).length !== method.params.length) throw new Error(method.name + ' 参数个数不正确');
    method.params.forEach(({ type }, j) => encode([], type, params[i][j]));
  }
  return { ops, params };
}

// 一个用例共用一张节点表。0 表示空指针，每行保存 val、next/left、random/right。
// 传给用户的多个入口指向同一批对象，保留相交链表、环和树中节点的引用关系。
function prepareArgs(problem, sig, args) {
  const spec = problem.argSpec || [];
  if (array(args).length !== (spec.length || sig.params.length)) throw new Error('函数参数个数不正确');
  const nodes = [];
  const values = [];
  const add = (v, a = 0, b = 0) => nodes.push([integer(v), a, b]);
  function list(items, tail = 0) {
    const first = nodes.length + 1;
    array(items).forEach((v, i) => add(v, i + 1 < items.length ? first + i + 1 : tail));
    return items.length ? first : tail;
  }
  function tree(items) {
    if (!array(items).length) return 0;
    const root = items[0] == null ? 0 : add(items[0]);
    let pos = 1;
    for (let id = root; id && id <= nodes.length && pos < items.length; id++) {
      for (let k = 1; k <= 2 && pos < items.length; k++) {
        const child = items[pos++];
        if (child !== null) nodes[id - 1][k] = add(child);
      }
    }
    if (items.slice(pos).some(x => x !== null)) throw new Error('二叉树层序数据存在没有父节点的元素');
    return root;
  }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const s = spec[i] || {};
    switch (s.kind) {
      case 'skip':
        break;
      case 'list':
        values.push(list(arg));
        break;
      case 'listArray':
        values.push(array(arg).map(items => list(items)));
        break;
      case 'cycleList': {
        const pos = integer(args[s.posArg]);
        if (pos < -1 || pos >= array(arg).length) throw new Error('环入口下标超出链表范围');
        values.push(list(arg, pos + 1));
        break;
      }
      case 'intersectLists': {
        const tail = list(arg);
        values.push(list(args[i + 1], tail), list(args[i + 2], tail));
        break;
      }
      case 'randomList': {
        array(arg).forEach((pair, j) => {
          if (array(pair).length !== 2) throw new Error('节点应为 [值, 随机指针下标]');
          const index = pair[1] === null ? -1 : integer(pair[1]);
          if (index < -1 || index >= arg.length) throw new Error('随机指针下标超出链表范围');
          add(pair[0], j + 1 < arg.length ? j + 2 : 0, index + 1);
        });
        values.push(arg.length ? 1 : 0);
        break;
      }
      case 'tree':
        values.push(tree(arg));
        break;
      case 'treeNode': {
        const index = nodes.findIndex(row => row[0] === integer(arg));
        if (index < 0) throw new Error('树中找不到指定节点');
        values.push(index + 1);
        break;
      }
      default:
        values.push(arg);
    }
  }
  return { nodes, values };
}

export function encodeCases(problem, sig) {
  const out = [problem.tests.length];
  const graphs = [];
  for (const test of problem.tests) {
    if (sig.methods) {
      out.push(test.ops.length - 1);
      test.ops.forEach((op, i) => {
        const index = sig.methods.findIndex(m => m.name === op);
        if (i) out.push(index);
        sig.methods[index].params.forEach((p, j) => encode(out, p.type, test.params[i][j]));
      });
      continue;
    }
    const { nodes, values } = prepareArgs(problem, sig, test.args);
    graphs.push(nodes);
    if (sig.graph) {
      out.push(nodes.length);
      for (const [v, a, b] of nodes) out.push(v, a, b);
    }
    sig.params.forEach(({ type }, i) =>
      encode(out, type.replace(/^(ListNode|TreeNode|Node)/, 'number'), values[i]),
    );
  }
  const input = out.join(' ') + '\n';
  if (input.length > JUDGE_LIMITS.inputBytes) throw new Error(quotaError('input', JUDGE_LIMITS.inputBytes));
  return { input, graphs };
}

export function decodeCase(sig, test, nodes, value) {
  if (value && typeof value.error === 'string') throw new Error(value.error);
  if (sig.kind === 'nodeIndex' || sig.kind === 'nodeVal') {
    if (!Number.isInteger(value) || value < 0 || value > nodes.length)
      throw new Error('必须返回输入中的节点对象');
    if (sig.kind === 'nodeIndex') return value - 1;
    if (sig.node === 'TreeNode' && !value) throw new Error('必须返回输入树中的节点对象');
    if (sig.shared && value && (!test.args[0].length || value !== 1))
      throw new Error('返回的节点不是两条链表的相交起点');
    return value ? nodes[value - 1][0] : null;
  }
  if (sig.kind === 'tree' || sig.kind === 'inputTree') {
    if (!Array.isArray(value)) throw new Error('无效的二叉树返回值');
    while (value.length && value.at(-1) === null) value.pop();
  }
  return value;
}
