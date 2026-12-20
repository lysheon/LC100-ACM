import { snake, typeName } from '../../engine/signature.js';

const reads = {
  number: 'input.num()',
  string: 'input.string()',
  'number[]': 'input.ints()',
  'number[][]': '(0..input.num()).map(|_| input.ints()).collect::<Vec<_>>()',
  'string[]': '(0..input.num()).map(|_| input.string()).collect::<Vec<_>>()',
  'character[][]':
    '(0..input.num()).map(|_| input.string().chars().collect::<Vec<char>>()).collect::<Vec<_>>()',
  TreeNode: 'nodes[input.num() as usize].clone()',
  Node: 'nodes[input.num() as usize].clone()',
  'ListNode[]': '(0..input.num()).map(|_| list(&rows, input.num())).collect::<Vec<_>>()',
};

const helpers = String.raw`
struct Input<'a>(std::str::SplitWhitespace<'a>);
impl Input<'_> {
    fn num(&mut self) -> i32 { self.0.next().unwrap().parse().unwrap() }
    fn ints(&mut self) -> Vec<i32> { (0..self.num()).map(|_| self.num()).collect() }
    fn string(&mut self) -> String {
        String::from_utf8(self.ints().into_iter().map(|x| x as u8).collect()).unwrap()
    }
}
trait Json { fn json(&self) -> String; }
impl Json for i32 { fn json(&self) -> String { self.to_string() } }
impl Json for f64 { fn json(&self) -> String { self.to_string() } }
impl Json for bool { fn json(&self) -> String { self.to_string() } }
impl Json for String {
    fn json(&self) -> String {
        let mut text = String::from("\"");
        for c in self.chars() {
            match c {
                '"' | '\\' => { text.push('\\'); text.push(c); }
                '\0'..='\u{1f}' => text.push_str(&format!("\\u{:04x}", c as u32)),
                _ => text.push(c)
            }
        }
        text.push('"'); text
    }
}
impl<T: Json> Json for Vec<T> {
    fn json(&self) -> String {
        format!("[{}]", self.iter().map(Json::json).collect::<Vec<_>>().join(","))
    }
}
impl<T: Json> Json for Option<T> {
    fn json(&self) -> String { self.as_ref().map_or_else(|| "null".to_string(), Json::json) }
}
`;

function definition(sig) {
  if (!sig.node) return '';
  const { node } = sig;
  const first = node === 'TreeNode' ? 'left' : 'next';
  const second = node === 'TreeNode' ? 'right' : node === 'Node' ? 'random' : null;
  const link = typeName('rust', node, sig).replace('Rc<RefCell<', 'std::rc::Rc<std::cell::RefCell<');
  return `
#[derive(PartialEq, Eq, Clone, Debug)]
pub struct ${node} {
    pub val: i32,
    pub ${first}: ${link},
    ${second ? `pub ${second}: ${link},` : ''}
}
impl ${node} {
    pub fn new(val: i32) -> Self {
        Self { val, ${first}: None, ${second ? second + ': None,' : ''} }
    }
}
`;
}

function nodeHelpers(sig) {
  const { node, kind, shared } = sig;
  if (!node) return '';
  if (node === 'ListNode' && !shared)
    return `
fn list(rows: &[[i32; 3]], mut i: i32) -> Option<Box<ListNode>> {
    let mut vals = Vec::new();
    while i > 0 {
        let [val, next, _] = rows[i as usize];
        vals.push(val);
        i = next;
    }
    vals.into_iter().rev().fold(None, |next, val| Some(Box::new(ListNode { val, next })))
}
fn serialize(mut p: Option<Box<ListNode>>) -> String {
    let mut values = Vec::new();
    while let Some(node) = p {
        values.push(node.val);
        p = node.next;
    }
    values.json()
}
`;
  const tree = node === 'TreeNode';
  let code = `
type Link = Option<std::rc::Rc<std::cell::RefCell<${node}>>>;
fn same(a: &Link, b: &Link) -> bool {
    match (a,b) {
        (None, None) => true,
        (Some(x), Some(y)) => std::rc::Rc::ptr_eq(x, y),
        _ => false,
    }
}
fn graph(rows: &[[i32; 3]]) -> Vec<Link> {
    let mut nodes = vec![None];
    for row in &rows[1..] {
        nodes.push(Some(std::rc::Rc::new(std::cell::RefCell::new(${node}::new(row[0])))));
    }
    for i in 1..nodes.len() {
        let mut p = nodes[i].as_ref().unwrap().borrow_mut();
        p.${tree ? 'left' : 'next'} = nodes[rows[i][1] as usize].clone();
        ${node === 'ListNode' ? '' : `p.${tree ? 'right' : 'random'} = nodes[rows[i][2] as usize].clone();`}
    }
    nodes
}
`;
  if (kind === 'tree' || kind === 'inputTree')
    code += `
fn serialize(root: Link) -> String {
    let mut result = Vec::new();
    let mut queue = std::collections::VecDeque::from([root]);
    let mut seen = std::collections::HashSet::new();
    while let Some(item) = queue.pop_front() {
        if let Some(p) = item {
            if !seen.insert(std::rc::Rc::as_ptr(&p)) || seen.len() > 100000 {
                return r#"{"error":"节点重复或过多"}"#.into();
            }
            let node = p.borrow();
            result.push(Some(node.val));
            queue.push_back(node.left.clone());
            queue.push_back(node.right.clone());
        } else { result.push(None); }
    }
    result.json()
}
`;
  if (kind === 'randomList')
    code += `
fn copy_result(head: Link, nodes: &[Link], rows: &[[i32; 3]]) -> String {
    let mut originals = std::collections::HashSet::new();
    for i in 1..nodes.len() {
        let p = nodes[i].as_ref().unwrap();
        originals.insert(std::rc::Rc::as_ptr(p));
        let node = p.borrow();
        let [val, next, random] = rows[i];
        if node.val != val || !same(&node.next, &nodes[next as usize]) || !same(&node.random, &nodes[random as usize]) {
            return r#"{"error":"调用后不得修改输入链表"}"#.into();
        }
    }
    let mut ids = std::collections::HashMap::new();
    let mut copy = Vec::new();
    let mut cur = head;
    while let Some(p) = cur {
        let key = std::rc::Rc::as_ptr(&p);
        if originals.contains(&key) { return r#"{"error":"必须返回由全新节点组成的深拷贝"}"#.into(); }
        if copy.len() >= 100000 || ids.insert(key, copy.len() as i32).is_some() {
            return r#"{"error":"链表包含环或过长"}"#.into();
        }
        cur = p.borrow().next.clone();
        copy.push(p);
    }
    let mut result = Vec::new();
    for p in &copy {
        let node = p.borrow();
        let target = node.random.as_ref().and_then(|q| ids.get(&std::rc::Rc::as_ptr(q)).copied());
        if node.random.is_some() && target.is_none() {
            return r#"{"error":"随机指针必须指向复制链表内部"}"#.into();
        }
        result.push(vec![Some(node.val), target]);
    }
    result.json()
}
`;
  return code;
}

function body(sig) {
  if (sig.methods) {
    const args = m => m.params.map(p => reads[p.type]).join(', ');
    const arms = sig.methods.slice(1).map((m, i) => {
      const call = `obj.${snake(m.name)}(${args(m)})`;
      return `${i + 1} => ${m.result === 'void' ? `{ ${call}; "null".to_string() }` : `${call}.json()`},`;
    });
    return `let count = input.num();
    let mut obj = ${sig.name}::new(${args(sig.methods[0])});
    let mut result = vec!["null".to_string()];
    for _ in 0..count {
        result.push(match input.num() {
            ${arms.join('\n            ')}
            _ => unreachable!()
        });
    }
    format!("[{}]", result.join(","))`;
  }
  const boxed = sig.node === 'ListNode' && !sig.shared;
  const decls = sig.params.map(({ type }, i) => {
    const expr = type === 'ListNode' ? (boxed ? 'list(&rows, input.num())' : reads.Node) : reads[type];
    return `let ${sig.mutates && !i ? 'mut ' : ''}a${i} = ${expr};`;
  });
  const params = sig.params.map((_, i) => (sig.mutates && !i ? '&mut a' : 'a') + i);
  const call = `Solution::${snake(sig.name)}(${params.join(', ')})`;
  const result = sig.mutates ? 'a0' : 'got';
  let out = result + '.json()';
  if (sig.kind === 'nodeIndex' || sig.kind === 'nodeVal')
    out = 'nodes.iter().position(|p| same(p, &got)).map_or(-1, |i| i as i32).json()';
  if (sig.kind === 'randomList') out = 'copy_result(got, &nodes, &rows)';
  if (['list', 'tree', 'inputTree'].includes(sig.kind)) out = `serialize(${result})`;
  return `${
    sig.graph
      ? `let mut rows = vec![[0; 3]];
    for _ in 0..input.num() { rows.push([input.num(), input.num(), input.num()]); }
    ${boxed ? '' : 'let nodes = graph(&rows);'}`
      : ''
  }
    ${decls.join('\n    ')}
    ${sig.mutates ? '' : 'let got = '}${call};
    ${out}`;
}

export function source(sig, code) {
  return `${code}
${sig.methods || /\bstruct\s+Solution\b/.test(code) ? '' : 'pub struct Solution;'}
${definition(sig)}
#[allow(dead_code, unused_imports)]
mod lc_driver {
use super::*;
${helpers}
${nodeHelpers(sig)}
fn test(input: &mut Input) -> String {
    ${body(sig)}
}
pub fn run() {
    let data = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut input = Input(data.split_whitespace());
    for _ in 0..input.num() {
        let result = test(&mut input);
        println!("\\n@@JUDGE@@ {}", result);
    }
}
}
fn main() { lc_driver::run() }
`;
}
