import { JUDGE_LIMITS, quotaError } from '../../../shared/judge-contract.js';

// ---------- 链表/二叉树构造与序列化（JS 版，注入用户 Worker） ----------
const JS_PREAMBLE = `
function __buildList(arr){const d={val:0,next:null};let c=d;for(const v of arr){c.next={val:v,next:null};c=c.next}return d.next}
function __buildCycle(arr,pos){const d={val:0,next:null};let c=d;const nodes=[];for(const v of arr){c.next={val:v,next:null};c=c.next;nodes.push(c)}if(pos>=0&&pos<nodes.length){c.next=nodes[pos]}return d.next}
function __listToArray(h){const r=[];let g=0;while(h&&g++<100000){r.push(h.val);h=h.next}return r}
function __buildListArray(arr2d){return arr2d.map(function(a){return __buildList(a)})}
function __buildIntersect(shared,aOnly,bOnly){const sharedHead=__buildList(shared);const attach=function(only){if(!only.length)return sharedHead;const h=__buildList(only);let t=h;while(t.next)t=t.next;t.next=sharedHead;return h};return [attach(aOnly),attach(bOnly)]}
function __buildRandomList(desc){const nodes=desc.map(function(pair){return {val:pair[0],next:null,random:null}});nodes.forEach(function(n,i){n.next=nodes[i+1]||null;n.random=desc[i][1]===null?null:nodes[desc[i][1]]});return nodes.length?nodes[0]:null}
function __randomNodes(head){const nodes=[];const seen=new Set();let cur=head;while(cur){if(seen.has(cur)||nodes.length>=100000)throw new Error('链表包含环或过长');seen.add(cur);nodes.push(cur);cur=cur.next}return nodes}
function __randomListToArray(head){const nodes=__randomNodes(head);const idx=new Map(nodes.map(function(n,i){return [n,i]}));return nodes.map(function(n){if(n.random!==null&&!idx.has(n.random))throw new Error('random 必须指向返回链表中的节点');return [n.val,n.random===null?null:idx.get(n.random)]})}
function __nodeIndex(head,node){if(node===null||node===undefined)return -1;let i=0,g=0,cur=head;while(cur&&g++<100000){if(cur===node)return i;cur=cur.next;i++}return -1}
function __buildTree(arr){if(!arr||!arr.length||arr[0]===null||arr[0]===undefined)return null;const nodes=arr.map(v=>v==null?null:{val:v,left:null,right:null});let j=1;for(let i=0;i<nodes.length;i++){if(!nodes[i])continue;if(j<nodes.length)nodes[i].left=nodes[j++]||null;if(j<nodes.length)nodes[i].right=nodes[j++]||null}return nodes[0]}
function __treeToArray(root){if(!root)return[];const r=[];const q=[root];while(q.length){const n=q.shift();if(n){r.push(n.val);q.push(n.left);q.push(n.right)}else{r.push(null)}}while(r.length&&r[r.length-1]===null)r.pop();return r}
function __treeContains(root,target){if(!target)return false;const q=[root];while(q.length){const n=q.shift();if(!n)continue;if(n===target)return true;q.push(n.left,n.right)}return false}
function __buildArgs(spec,args){const out=[];const treeCache={};const getTree=function(i){if(!(i in treeCache))treeCache[i]=__buildTree(args[i]);return treeCache[i]};const findNode=function(root,val){if(!root)return null;const q=[root];while(q.length){const n=q.shift();if(n.val===val)return n;if(n.left)q.push(n.left);if(n.right)q.push(n.right)}return null};for(let i=0;i<args.length;i++){const s=spec&&spec[i];const kind=s?s.kind:'plain';if(kind==='skip')continue;if(kind==='list')out.push(__buildList(args[i]));else if(kind==='cycleList')out.push(__buildCycle(args[i],args[s.posArg]));else if(kind==='tree')out.push(getTree(i));else if(kind==='treeNode')out.push(findNode(getTree(s.treeArg),args[i]));else if(kind==='listArray')out.push(__buildListArray(args[i]));else if(kind==='randomList')out.push(__buildRandomList(args[i]));else if(kind==='intersectLists'){const pair=__buildIntersect(args[i],args[i+1],args[i+2]);out.push(pair[0],pair[1])}else out.push(JSON.parse(JSON.stringify(args[i])))}return out}
function __contractBefore(args,contract){if(!contract)return null;const state={};if(contract.preserveRandomListArg!==undefined)state.randomSnapshot=JSON.stringify(__randomListToArray(args[contract.preserveRandomListArg]));return state}
function __contractAfter(args,got,contract,state){if(!contract)return null;if(contract.preserveRandomListArg!==undefined&&JSON.stringify(__randomListToArray(args[contract.preserveRandomListArg]))!==state.randomSnapshot)return '调用后不得修改输入链表';if(contract.deepCopyRandomListArg!==undefined){const originals=new Set(__randomNodes(args[contract.deepCopyRandomListArg]));for(const node of __randomNodes(got)){if(originals.has(node))return '必须返回由全新节点组成的深拷贝'}__randomListToArray(got)}if(contract.returnNodeFromTreeArg!==undefined&&!__treeContains(args[contract.returnNodeFromTreeArg],got))return '必须返回输入树中的节点对象';return null}
function __serialize(v,kind){if(kind==='list')return __listToArray(v);if(kind==='tree')return __treeToArray(v);if(kind==='randomList')return __randomListToArray(v);if(kind==='nodeVal')return v===null||v===undefined?null:v.val;return v}
function __checkResult(v){const seen=new Set(),stack=[{v:v,d:0}];let count=0;while(stack.length){const x=stack.pop(),item=x.v;if(++count>${JUDGE_LIMITS.resultNodes}||x.d>${JUDGE_LIMITS.resultDepth})return '返回结构过大或嵌套过深';if(item===null||typeof item==='string'||typeof item==='boolean')continue;if(typeof item==='number'){if(!Number.isFinite(item))return '返回值包含不可序列化的非有限数字';continue}if(typeof item!=='object')return '返回值包含不可序列化的 '+typeof item;if(seen.has(item))continue;seen.add(item);for(const k of Object.keys(item))stack.push({v:item[k],d:x.d+1})}let json;try{json=JSON.stringify(v)}catch(e){return '返回值无法序列化'}if(json===undefined)return '返回值不可序列化';if(new TextEncoder().encode(json).byteLength>${JUDGE_LIMITS.resultBytes})return '返回结构超出限制（最多 ${JUDGE_LIMITS.resultBytes} 字节）';return null}
`;

// V8 的 new Function 会把函数体包进 "function anonymous(参数\n) {\n" 两行包装，
// 堆栈里的 <anonymous>:行:列 减去该偏移才是用户代码行号。
const JS_FUNCTION_LINE_OFFSET = 2;

// ---------- console 捕获与错误信息提取（注入用户 Worker） ----------
// core/design 模式在用例执行期间替换全局 console；ACM 模式把 fake console 作为参数注入。
const JS_CONSOLE_PREAMBLE = `
function __fmtConsoleValue(v, seen) {
  if (typeof v === 'string') return v;
  if (v === null || typeof v !== 'object') return String(v);
  seen = seen || new Set();
  if (seen.has(v)) return String(v);
  if (v instanceof Map) {
    seen.add(v);
    const parts = [];
    let i = 0;
    for (const [k, val] of v) { if (i++ >= 100) { parts.push('...'); break; } parts.push(__fmtConsoleValue(k, seen) + ' => ' + __fmtConsoleValue(val, seen)); }
    return 'Map(' + v.size + ') { ' + parts.join(', ') + ' }';
  }
  if (v instanceof Set) {
    seen.add(v);
    const parts = [];
    let i = 0;
    for (const item of v) { if (i++ >= 100) { parts.push('...'); break; } parts.push(__fmtConsoleValue(item, seen)); }
    return 'Set(' + v.size + ') { ' + parts.join(', ') + ' }';
  }
  try {
    const text = JSON.stringify(v);
    return text === undefined ? String(v) : text;
  } catch (e) {
    return String(v);
  }
}
function __consoleCapture() {
  const lines = [];
  let bytes = 0;
  const write = function () {
    let line;
    try {
      line = Array.prototype.map.call(arguments, function (v) { return __fmtConsoleValue(v); }).join(' ');
    } catch (e) {
      line = Array.prototype.map.call(arguments, function (v) { try { return String(v); } catch (e2) { return '[unprintable]'; } }).join(' ');
    }
    bytes += new TextEncoder().encode(line + '\\n').byteLength;
    if (bytes > ${JUDGE_LIMITS.stdoutBytes}) { const err = new Error(${JSON.stringify(quotaError('stdout', JUDGE_LIMITS.stdoutBytes))}); err.__judgeInternal = true; throw err; }
    lines.push(line);
  };
  const fake = { log: write, error: write, warn: write, info: write, debug: write };
  return { lines: lines, fake: fake };
}
function __capText(cap) { return cap.lines.length ? cap.lines.join('\\n') + '\\n' : ''; }
function __jsErrorInfo(e) {
  const raw = String((e && e.stack) || e);
  const message = String((e && e.message) || e).split('\\n')[0];
  let line = null;
  if (!e || !e.__judgeInternal) {
    const moduleLine = raw.match(/^\\s*at\\s+[^\\n]*?main\\.(?:ts|m?js):(\\d+):(\\d+)/m);
    const m = raw.match(/^\\s*at\\s+[^\\n]*?<anonymous>:(\\d+):(\\d+)/m);
    if (moduleLine) line = Number(moduleLine[1]);
    else if (m) { const n = Number(m[1]) - ${JS_FUNCTION_LINE_OFFSET}; if (n >= 1) line = n; }
  }
  return { message: message, raw: raw, line: line };
}
`;

const JS_CORE_PREAMBLE = JS_PREAMBLE + JS_CONSOLE_PREAMBLE;


// ---------- JavaScript 运行 ----------

function jsCoreSource(problem, code, factory) {
  if (problem.design) return jsDesignSource(problem, code, factory);
  const fname = problem.functionName;
  const factoryBody = `${code}\n;return typeof ${fname} === 'function' ? ${fname} : null;`;
  const create = factory ?? `new Function(${JSON.stringify(factoryBody)})()`;
  return (
    JS_CORE_PREAMBLE +
    `const __tests = ${JSON.stringify(problem.tests)};\n` +
    `const __argSpec = ${JSON.stringify(problem.argSpec || null)};\n` +
    `const __contract = ${JSON.stringify(problem.judgeContract || null)};\n` +
    `const __rk = ${JSON.stringify(problem.resultKind || 'plain')};\n` +
    `let __userFn; try { __userFn = ${create}; } catch (e) { const __ei = __jsErrorInfo(e); __judgeSend({ compileError: __ei.message, rawError: __ei.raw, errorLine: __ei.line }); }\n` +
    `if (__userFn === null) __judgeSend({ compileError: '未找到函数 ${fname}，请保持函数名不变' });\n` +
    `else if (__userFn) {\n` +
    `  const __results = [];\n` +
    `  for (const t of __tests) {\n` +
    `    const __cap = __consoleCapture(); const __savedConsole = globalThis.console; globalThis.console = __cap.fake; const __t0 = performance.now();\n` +
    `    try {\n` +
    `      const args = __buildArgs(__argSpec, t.args); const before = __contractBefore(args, __contract);\n` +
    `      let got = __userFn(...args);\n` +
    `      if (got && typeof got.then === 'function') throw new Error('不支持 Promise 返回值，请返回同步结果');\n` +
    `      const contractError = __contractAfter(args, got, __contract, before); if (contractError) throw new Error(contractError);\n` +
    `      if (__rk === 'nodeIndex') got = __nodeIndex(args[0], got);\n` +
    `      else if (__rk === 'inputTree') got = __treeToArray(args[0]);\n` +
    `      else if (__rk === 'inputList') got = __listToArray(args[0]);\n` +
    `      else if (__rk === 'inputArray') got = args[0];\n` +
    `      else got = __serialize(got, __rk);\n` +
    `      const quota = __checkResult(got); if (quota) throw new Error(quota);\n` +
    `      __results.push({ ok: true, got, stdout: __capText(__cap), timeMs: Math.round(performance.now() - __t0) });\n` +
    `    } catch (e) { const __ei = __jsErrorInfo(e); __results.push({ ok: false, error: __ei.message, rawError: __ei.raw, errorLine: __ei.line, stdout: __capText(__cap), timeMs: Math.round(performance.now() - __t0) }); }\n` +
    `    finally { globalThis.console = __savedConsole; }\n` +
    `  }\n` +
    `  __judgeSend({ results: __results });\n` +
    `}\n`
  );
}

function jsDesignSource(problem, code, factory) {
  const cname = problem.className;
  const factoryBody = `${code}\n;return typeof ${cname} === 'function' ? ${cname} : null;`;
  const create = factory ?? `new Function(${JSON.stringify(factoryBody)})()`;
  return (
    JS_CORE_PREAMBLE +
    `const __tests = ${JSON.stringify(problem.tests)}; const __CNAME = ${JSON.stringify(cname)};\n` +
    `let __UserClass; try { __UserClass = ${create}; } catch (e) { const __ei = __jsErrorInfo(e); __judgeSend({ compileError: __ei.message, rawError: __ei.raw, errorLine: __ei.line }); }\n` +
    `if (__UserClass === null) __judgeSend({ compileError: '未找到类 ${cname}，请保持类名不变' });\n` +
    `else if (__UserClass) {\n` +
    `  const __results = [];\n` +
    `  for (const t of __tests) {\n` +
    `    const __cap = __consoleCapture(); const __savedConsole = globalThis.console; globalThis.console = __cap.fake; const __t0 = performance.now();\n` +
    `    try {\n` +
    `      let obj = null; const out = [];\n` +
    `      for (let i = 0; i < t.ops.length; i++) {\n` +
    `        const op = t.ops[i], params = t.params[i];\n` +
    `        if (op === __CNAME) { obj = new __UserClass(...params); out.push(null); }\n` +
    `        else { const r = obj[op](...params); if (r && typeof r.then === 'function') throw new Error('不支持 Promise 返回值，请返回同步结果'); out.push(r === undefined ? null : r); }\n` +
    `      }\n` +
    `      const quota = __checkResult(out); if (quota) throw new Error(quota); __results.push({ ok: true, got: out, stdout: __capText(__cap), timeMs: Math.round(performance.now() - __t0) });\n` +
    `    } catch (e) { const __ei = __jsErrorInfo(e); __results.push({ ok: false, error: __ei.message, rawError: __ei.raw, errorLine: __ei.line, stdout: __capText(__cap), timeMs: Math.round(performance.now() - __t0) }); }\n` +
    `    finally { globalThis.console = __savedConsole; }\n` +
    `  }\n` +
    `  __judgeSend({ results: __results });\n` +
    `}\n`
  );
}

function jsAcmSource(problem, code, factory) {
  const create = factory ?? `new Function('input', 'console', ${JSON.stringify(code)})`;
  return (
    JS_CONSOLE_PREAMBLE +
    `const __tests = ${JSON.stringify(problem.acmTests)}; let __userFn;\n` +
    `try { __userFn = ${create}; } catch (e) { const __ei = __jsErrorInfo(e); __judgeSend({ compileError: __ei.message, rawError: __ei.raw, errorLine: __ei.line }); }\n` +
    `if (__userFn) {\n` +
    `  const __results = [];\n` +
    `  for (const t of __tests) {\n` +
    `    const __cap = __consoleCapture(); const __t0 = performance.now();\n` +
    `    try {\n` +
    `      const returned = __userFn(t.input, __cap.fake); if (returned && typeof returned.then === 'function') throw new Error('不支持 Promise，请使用同步代码');\n` +
    `      __results.push({ ok: true, stdout: __capText(__cap), timeMs: Math.round(performance.now() - __t0) });\n` +
    `    } catch (e) { const __ei = __jsErrorInfo(e); __results.push({ ok: false, stdout: __cap.lines.join('\\n'), error: __ei.message, rawError: __ei.raw, errorLine: __ei.line, timeMs: Math.round(performance.now() - __t0) }); }\n` +
    `  }\n` +
    `  __judgeSend({ results: __results });\n` +
    `}\n`
  );
}


export { jsCoreSource, jsDesignSource, jsAcmSource };
