// 题库中的 JavaScript JSDoc 是普通题的参数来源。设计题的签名不能从样例值推断，
// 例如 findMedian 的整数组合也需要返回浮点数。
const designs = {
  MyQueue: [
    ['MyQueue', 'void'],
    ['push', 'void', 'x:number'],
    ['pop', 'number'],
    ['peek', 'number'],
    ['empty', 'boolean'],
  ],
  LRUCache: [
    ['LRUCache', 'void', 'capacity:number'],
    ['get', 'number', 'key:number'],
    ['put', 'void', 'key:number', 'value:number'],
  ],
  MinStack: [
    ['MinStack', 'void'],
    ['push', 'void', 'val:number'],
    ['pop', 'void'],
    ['top', 'number'],
    ['getMin', 'number'],
  ],
  Trie: [
    ['Trie', 'void'],
    ['insert', 'void', 'word:string'],
    ['search', 'boolean', 'word:string'],
    ['startsWith', 'boolean', 'prefix:string'],
  ],
  MedianFinder: [
    ['MedianFinder', 'void'],
    ['addNum', 'void', 'num:number'],
    ['findMedian', 'double'],
  ],
};

export function signature(problem) {
  if (problem.design) {
    const methods = designs[problem.className].map(([name, result, ...params]) => ({
      name,
      result,
      params: params.map(p => {
        const [name, type] = p.split(':');
        return { name, type };
      }),
    }));
    return { name: problem.className, methods };
  }
  if (problem.codec) {
    return {
      id: problem.id,
      name: problem.functionName,
      params: [{ name: 'root', type: 'TreeNode' }],
      result: 'TreeNode',
      kind: 'tree',
      node: 'TreeNode',
      graph: true,
    };
  }
  const doc = problem.templates.core.javascript;
  const params = Array.from(doc.matchAll(/@param\s+\{([^}]+)\}\s+(\w+)/g), ([, type, name]) => ({
    name,
    type,
  }));
  const result = problem.id === 4 ? 'double' : doc.match(/@returns?\s+\{([^}]+)\}/)?.[1];
  if (!result) throw new Error('题目缺少返回类型');
  const kind = problem.resultKind || 'plain';
  const node = ['ListNode', 'TreeNode', 'Node'].find(
    t => t === result || params.some(p => p.type === t || p.type === t + '[]'),
  );
  const shared = problem.argSpec?.some(s => s.kind === 'intersectLists' || s.kind === 'cycleList');
  return {
    id: problem.id,
    name: problem.functionName,
    params,
    result,
    kind: kind === 'inputList' ? 'list' : kind,
    node,
    graph: Boolean(node && params.some(p => p.type.startsWith(node))),
    shared,
    mutates: ['inputArray', 'inputTree', 'inputList'].includes(kind),
  };
}

export const capital = name => name[0].toUpperCase() + name.slice(1);
export const snake = name =>
  name
    .replace(/([A-Z])([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase();
export const cMethod = (cls, op) =>
  cls[0].toLowerCase() + cls.slice(1) + (op === cls ? 'Create' : capital(op));

const types = {
  java: { number: 'int', double: 'double', boolean: 'boolean', string: 'String', character: 'char' },
  go: { number: 'int', double: 'float64', boolean: 'bool', string: 'string', character: 'byte' },
  rust: { number: 'i32', double: 'f64', boolean: 'bool', string: 'String', character: 'char' },
  swift: { number: 'Int', double: 'Double', boolean: 'Bool', string: 'String', character: 'Character' },
  c: { number: 'int', double: 'double', boolean: 'bool', string: 'char*', character: 'char' },
};

export function typeName(lang, type, sig) {
  if (type === 'void') return 'void';
  if (type.endsWith('[]')) {
    const item = typeName(lang, type.slice(0, -2), sig);
    return {
      java: item + '[]',
      go: '[]' + item,
      swift: '[' + item + ']',
      rust: 'Vec<' + item + '>',
      c: item + '*',
    }[lang];
  }
  if (types[lang][type]) return types[lang][type];
  if (lang === 'c') return 'struct ' + type + '*';
  if (lang === 'go') return '*' + type;
  if (lang === 'swift') return type + '?';
  if (lang === 'rust') {
    return type === 'ListNode' && !sig.shared ? 'Option<Box<ListNode>>' : `Option<Rc<RefCell<${type}>>>`;
  }
  return type;
}

export function cParams({ type, name }) {
  const params = [`${typeName('c', type)} ${name}`];
  if (type.endsWith('[]')) params.push(`int ${name}Size`);
  if (type.endsWith('[][]')) params.push(`int* ${name}ColSize`);
  return params;
}

function javaResult(sig) {
  if ([17, 22, 93].includes(sig.id)) return 'List<String>';
  if ([94, 199, 54, 438, 763].includes(sig.id)) return 'List<Integer>';
  if (sig.result === 'number[][]' && sig.id !== 56) return 'List<List<Integer>>';
  if (sig.result === 'string[][]') return 'List<List<String>>';
  return typeName('java', sig.result);
}

function emptyResult(lang, type) {
  if (type === 'void') return '';
  if (type === 'boolean') return 'false';
  if (type === 'number' || type === 'double') return type === 'double' ? '0.0' : '0';
  if (type === 'string') return '""';
  if (lang === 'swift' && type.endsWith('[]')) return '[]';
  if (lang === 'java') return 'null';
  if (lang === 'c') return '0';
  return 'nil';
}

function methodTemplate(lang, sig, fn, ctor) {
  const { name, result, params } = fn;
  const ret = typeName(lang, result, sig);
  const fields = params.map(({ type, name }, i) => {
    const t = typeName(lang, type, sig);
    const mutate = sig.mutates && i === 0;
    if (lang === 'go') return `${name} ${t}`;
    if (lang === 'swift') return `_ ${name}: ${mutate && sig.kind === 'inputArray' ? 'inout ' : ''}${t}`;
    if (lang === 'rust') return `${snake(name)}: ${mutate ? '&mut ' : ''}${t}`;
    return `${sig.id === 139 && name === 'wordDict' ? 'List<String>' : t} ${name}`;
  });
  const args = fields.join(', ');
  const comment = sig.mutates ? '// 请在原数据上修改' : '// TODO';
  const value = emptyResult(lang, result);
  const body = end => `{\n        ${comment}${value ? '\n        return ' + value + end : ''}\n    }`;
  if (lang === 'java') {
    const decl = ctor ? name : `${javaResult(fn)} ${name}`;
    return `    public ${decl}(${args}) ${body(';')}`;
  }
  if (lang === 'swift') {
    const decl = ctor ? 'init' : 'func ' + name;
    return `    ${decl}(${args})${value ? ' -> ' + ret : ''} ${body('')}`;
  }
  if (lang === 'go') {
    const decl = ctor ? 'Constructor' : sig.methods ? `(this *${sig.name}) ${capital(name)}` : name;
    const output = ctor ? sig.name : value ? ret : '';
    const expr = ctor ? sig.name + '{}' : value;
    return `func ${decl}(${args})${output ? ' ' + output : ''} {\n\t${comment}${expr ? '\n\treturn ' + expr : ''}\n}`;
  }
  if (lang === 'rust') {
    if (sig.methods && !ctor) fields.unshift('&mut self');
    const decl = ctor ? 'fn new' : (sig.methods ? 'fn ' : 'pub fn ') + snake(name);
    const output = ctor ? 'Self' : value ? ret : '';
    const expr = ctor ? 'Self {}' : value ? 'Default::default()' : '';
    return `    ${decl}(${fields.join(', ')})${output ? ' -> ' + output : ''} {\n        ${comment}${expr ? '\n        ' + expr : ''}\n    }`;
  }
  const decl = sig.methods ? cMethod(sig.name, name) : name;
  const cArgs = params.flatMap(cParams);
  if (sig.methods && !ctor) cArgs.unshift(sig.name + '* obj');
  if (result.endsWith('[]')) cArgs.push('int* returnSize');
  if (result.endsWith('[][]')) cArgs.push('int** returnColumnSizes');
  const expr = ctor ? '0' : value;
  const init = result.endsWith('[]') ? '\n    *returnSize = 0;' : '';
  return `${ctor ? sig.name + '*' : ret} ${decl}(${cArgs.join(', ') || 'void'}) {\n    ${comment}${init}${expr ? '\n    return ' + expr + ';' : ''}\n}`;
}

export function nativeTemplate(problem, lang) {
  const sig = signature(problem);
  const cls = sig.methods ? sig.name : 'Solution';
  const methods = (sig.methods || [sig]).map((fn, i) =>
    methodTemplate(lang, sig, fn, sig.methods && i === 0),
  );
  let body = methods.join('\n\n');
  if (lang === 'c' && sig.methods) {
    body = `typedef struct {\n    int size; // 按需定义字段\n} ${cls};\n\n${body}\n\nvoid ${cMethod(cls, 'free')}(${cls}* obj) {\n    // TODO\n}`;
  }
  if (lang === 'go' && sig.methods) body = `type ${cls} struct {\n\t// 按需定义字段\n}\n\n${body}`;
  if (lang === 'java' || lang === 'swift') body = `class ${cls} {\n${body}\n}`;
  if (lang === 'rust') {
    const struct = sig.methods ? `struct ${cls} {\n    // 按需定义字段\n}\n\n` : '';
    body = `${struct}impl ${cls} {\n${body}\n}`;
  }
  if (sig.node) {
    let names = { ListNode: 'val, next', TreeNode: 'val, left, right', Node: 'val, next, random' }[sig.node];
    if (lang === 'go') names = names.replace(/\b\w/g, c => c.toUpperCase());
    body = `// 已提供 ${sig.node}（${names}），无需重复定义。\n${body}`;
  }
  return body + '\n';
}
