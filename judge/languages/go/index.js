import { capital, typeName } from '../../engine/signature.js';

const reads = {
  number: 'lcNum()',
  string: 'lcStr()',
  'number[]': 'lcInts()',
  'number[][]': 'lcMatrix()',
  'string[]': 'lcStrings()',
  'character[][]': 'lcChars()',
  ListNode: 'lcNodes[lcNum()]',
  TreeNode: 'lcNodes[lcNum()]',
  Node: 'lcNodes[lcNum()]',
  'ListNode[]': 'lcLists()',
};

const helpers = `
var lcIn = lcBufio.NewReader(lcOs.Stdin)
func lcNum() int { var n int; if _, e := lcFmt.Fscan(lcIn, &n); e != nil { panic(e) }; return n }
func lcStr() string {
  b := make([]byte, lcNum()); for i := range b { b[i] = byte(lcNum()) }; return string(b)
}
func lcInts() []int {
  a := make([]int, lcNum()); for i := range a { a[i] = lcNum() }; return a
}
func lcMatrix() [][]int {
  a := make([][]int, lcNum()); for i := range a { a[i] = lcInts() }; return a
}
func lcStrings() []string {
  a := make([]string, lcNum()); for i := range a { a[i] = lcStr() }; return a
}
func lcChars() [][]byte {
  a := make([][]byte, lcNum()); for i := range a { a[i] = []byte(lcStr()) }; return a
}
`;

function nodeHelpers(sig) {
  const { node, kind } = sig;
  if (!node) return '';
  const fields = node === 'TreeNode' ? 'Left, Right' : node === 'Node' ? 'Next, Random' : 'Next';
  let code = `type ${node} struct { Val int; ${fields} *${node} }\n`;
  if (sig.graph)
    code += `
var lcNodes []*${node}
var lcRows [][3]int
func lcGraph() {
  lcNodes = make([]*${node}, lcNum()+1)
  lcRows = make([][3]int, len(lcNodes))
  for i := 1; i < len(lcNodes); i++ {
    lcRows[i] = [3]int{lcNum(), lcNum(), lcNum()}
    lcNodes[i] = &${node}{Val:lcRows[i][0]}
  }
  for i := 1; i < len(lcNodes); i++ {
    lcNodes[i].${node === 'TreeNode' ? 'Left' : 'Next'} = lcNodes[lcRows[i][1]]
    ${node === 'ListNode' ? '' : `lcNodes[i].${node === 'TreeNode' ? 'Right' : 'Random'} = lcNodes[lcRows[i][2]]`}
  }
}
func lcIdentity(p *${node}) int {
  for i, q := range lcNodes { if q == p { return i } }
  return -1
}
`;
  if (sig.params.some(p => p.type === 'ListNode[]'))
    code += `
func lcLists() []*ListNode {
  a := make([]*ListNode, lcNum()); for i := range a { a[i] = lcNodes[lcNum()] }; return a
}
`;
  if (kind === 'list' || kind === 'tree' || kind === 'inputTree')
    code += `
func lcSerialize(root *${node}) []interface{} {
  result := []interface{}{}
  q := []*${node}{root}
  seen := make(map[*${node}]bool)
  for i := 0; i < len(q); i++ {
    p := q[i]
    if p == nil { ${node === 'TreeNode' ? 'result = append(result,nil);' : ''} continue }
    if seen[p] || len(seen) >= 100000 { panic("节点重复或过多") }
    seen[p] = true
    result = append(result, p.Val)
    q = append(q, ${node === 'TreeNode' ? 'p.Left, p.Right' : 'p.Next'})
  }
  return result
}
`;
  if (kind === 'randomList')
    code += `
func lcSerialize(head *Node) []interface{} {
  orig := make(map[*Node]bool)
  for i := 1; i < len(lcNodes); i++ {
    p, r := lcNodes[i], lcRows[i]
    orig[p] = true
    if p.Val != r[0] || p.Next != lcNodes[r[1]] || p.Random != lcNodes[r[2]] { panic("调用后不得修改输入链表") }
  }
  ids := make(map[*Node]int)
  for p := head; p != nil; p = p.Next {
    if orig[p] { panic("必须返回由全新节点组成的深拷贝") }
    if _, exists := ids[p]; exists || len(ids) >= 100000 { panic("链表包含环或过长") }
    ids[p] = len(ids)
  }
  result := []interface{}{}
  for p := head; p != nil; p = p.Next {
    var target interface{}
    if p.Random != nil {
      id, ok := ids[p.Random]; if !ok { panic("随机指针必须指向复制链表内部") }; target = id
    }
    result = append(result, []interface{}{p.Val, target})
  }
  return result
}
`;
  return code;
}

function body(sig) {
  const args = m => m.params.map(p => reads[p.type]).join(', ');
  if (sig.methods) {
    const cases = sig.methods.slice(1).map((m, i) => {
      const call = `obj.${capital(m.name)}(${args(m)})`;
      return `case ${i + 1}: ${m.result === 'void' ? `${call}; result = append(result, nil)` : `result = append(result, ${call})`}`;
    });
    return `count := lcNum()
  obj := Constructor(${args(sig.methods[0])})
  result := []interface{}{nil}
  for i := 0; i < count; i++ {
    switch lcNum() {
      ${cases.join('\n      ')}
    }
  }
  return result`;
  }
  const decls = sig.params.map(({ type }, i) => `a${i} := ${reads[type]}`);
  const call = `${sig.name}(${sig.params.map((_, i) => 'a' + i).join(', ')})`;
  const result = sig.mutates ? 'a0' : 'got';
  const out = ['nodeIndex', 'nodeVal'].includes(sig.kind)
    ? `lcIdentity(${result})`
    : ['list', 'tree', 'inputTree', 'randomList'].includes(sig.kind)
      ? `lcSerialize(${result})`
      : result;
  return `${sig.graph ? 'lcGraph()' : ''}
  ${decls.join('\n  ')}
  ${sig.mutates ? '' : 'got := '}${call}
  ${sig.result.endsWith('[]') ? `if got == nil { got = ${typeName('go', sig.result)}{} }` : ''}
  return ${out}`;
}

export function source(sig, code) {
  // 驱动的包别名不能被用户代码引用，也不能与用户声明重名。
  const user = code.replace(/^[ \t]*package\s+main[ \t]*;?/m, '');
  let prefix = 'lc';
  while (['Bufio', 'Json', 'Fmt', 'Os'].some(name => user.includes(prefix + name))) prefix += '_';
  const driver = part => part.replace(/\blc(Bufio|Json|Fmt|Os)\b/g, prefix + '$1');
  const imports = driver(`import (
  lcBufio "bufio"
  lcJson "encoding/json"
  lcFmt "fmt"
  lcOs "os"
)`);
  const main = driver(`${helpers}
${nodeHelpers(sig)}
func lcTest() interface{} {
  ${body(sig)}
}
func lcPrint(value interface{}) {
  b, e := lcJson.Marshal(value); if e != nil { panic(e) }
  lcFmt.Println("\\n@@JUDGE@@" + string(b))
}
func main() {
  defer func() {
    if e := recover(); e != nil { lcPrint(map[string]string{"error":lcFmt.Sprint(e)}) }
  }()
  for count := lcNum(); count > 0; count-- { lcPrint(lcTest()) }
}
`);
  return `package main\n${imports}\n//line solution.go:1\n${user}\n//line driver.go:1\n${main}`;
}
