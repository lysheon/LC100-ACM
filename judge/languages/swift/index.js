import { typeName } from '../../engine/signature.js';

const reads = {
  number: 'lcNum()',
  string: 'lcString()',
  'number[]': 'lcInts()',
  'number[][]': '(0..<lcNum()).map { _ in lcInts() }',
  'string[]': '(0..<lcNum()).map { _ in lcString() }',
  'character[][]': '(0..<lcNum()).map { _ in Array(lcString()) }',
  ListNode: 'lcNodes[lcNum()]',
  TreeNode: 'lcNodes[lcNum()]',
  Node: 'lcNodes[lcNum()]',
  'ListNode[]': '(0..<lcNum()).map { _ in lcNodes[lcNum()] }',
};

// 同一 Swift 文件里的 import 对解答也可见，驱动只使用 Swift 标准库。
const helpers = String.raw`
private enum LCNull { case value }
private func lcQuote(_ text: String) -> String {
    var out = "\""
    for u in text.unicodeScalars {
        switch u.value {
        case 34: out += "\\\""
        case 92: out += "\\\\"
        case 0...31:
            let hex = String(u.value, radix: 16)
            out += "\\u" + String(repeating: "0", count: 4 - hex.count) + hex
        default: out.unicodeScalars.append(u)
        }
    }
    return out + "\""
}
private func lcJSON(_ value: Any) -> String {
    switch value {
    case is LCNull: return "null"
    case let n as Int: return String(n)
    case let b as Bool: return String(b)
    case let d as Double where d.isFinite: return String(d)
    case let s as String: return lcQuote(s)
    case let c as Character: return lcQuote(String(c))
    case let a as [Any]: return "[" + a.map(lcJSON).joined(separator: ",") + "]"
    case let e as [String: String]: return "{\"error\":" + lcQuote(e["error"] ?? "判题错误") + "}"
    default: return "{\"error\":\"无法序列化返回值\"}"
    }
}
private let lcInput = readLine()!.split(separator: " ").map { Int($0)! }
private var lcIndex = 0
private func lcNum() -> Int { defer { lcIndex += 1 }; return lcInput[lcIndex] }
private func lcInts() -> [Int] {
    let n = lcNum()
    defer { lcIndex += n }
    return Array(lcInput[lcIndex..<(lcIndex + n)])
}
private func lcString() -> String {
    return String(decoding: lcInts().map { UInt8($0) }, as: UTF8.self)
}
`;

function nodeHelpers({ node, graph, kind }) {
  if (!node) return '';
  const tree = node === 'TreeNode';
  const first = tree ? 'left' : 'next';
  const second = tree ? 'right' : node === 'Node' ? 'random' : null;
  let code = `
public class ${node} {
    public var val: Int
    public var ${first}: ${node}?
    ${second ? `public var ${second}: ${node}?` : ''}
    public init(_ val: Int = 0) { self.val = val }
    public init(_ val: Int, _ a: ${node}?${second ? `, _ b: ${node}?` : ''}) {
        self.val = val
        self.${first} = a
        ${second ? `self.${second} = b` : ''}
    }
}
`;
  if (graph)
    code += `
private var lcNodes: [${node}?] = []
private var lcRows: [(Int, Int, Int)] = []
private func lcGraph() {
    let n = lcNum()
    lcRows = [(0, 0, 0)]
    lcNodes = [nil]
    for _ in 0..<n {
        let row = (lcNum(), lcNum(), lcNum())
        lcRows.append(row)
        lcNodes.append(${node}(row.0))
    }
    for i in 1..<lcNodes.count {
        let p = lcNodes[i]!
        p.${first} = lcNodes[lcRows[i].1]
        ${second ? `p.${second} = lcNodes[lcRows[i].2]` : ''}
    }
}
private func lcIdentity(_ p: ${node}?) -> Int {
    return lcNodes.firstIndex { $0 === p } ?? -1
}
`;
  if (kind === 'list' || kind === 'tree' || kind === 'inputTree')
    code += `
private func lcSerialize(_ root: ${node}?) -> Any {
    var q = [root], pos = 0
    var result: [Any] = []
    var seen = Set<ObjectIdentifier>()
    while pos < q.count {
        let current = q[pos]
        pos += 1
        guard let p = current else { ${tree ? 'result.append(LCNull.value);' : ''} continue }
        if !seen.insert(ObjectIdentifier(p)).inserted || seen.count > 100000 { return ["error": "节点重复或过多"] }
        result.append(p.val)
        ${tree ? 'q.append(p.left); q.append(p.right)' : 'q.append(p.next)'}
    }
    return result
}
`;
  if (kind === 'randomList')
    code += `
private func lcSerialize(_ head: Node?) -> Any {
    var orig = Set<ObjectIdentifier>()
    for i in 1..<lcNodes.count {
        let p = lcNodes[i]!, row = lcRows[i]
        orig.insert(ObjectIdentifier(p))
        if p.val != row.0 || p.next !== lcNodes[row.1] || p.random !== lcNodes[row.2] {
            return ["error": "调用后不得修改输入链表"]
        }
    }
    var ids = [ObjectIdentifier: Int]()
    var copy = [Node]()
    var cursor = head
    while let p = cursor {
        let id = ObjectIdentifier(p)
        if orig.contains(id) { return ["error": "必须返回由全新节点组成的深拷贝"] }
        if ids[id] != nil || copy.count >= 100000 { return ["error": "链表包含环或过长"] }
        ids[id] = copy.count
        copy.append(p)
        cursor = p.next
    }
    var result: [[Any]] = []
    for p in copy {
        var target: Any = LCNull.value
        if let link = p.random {
            guard let index = ids[ObjectIdentifier(link)] else { return ["error": "随机指针必须指向复制链表内部"] }
            target = index
        }
        result.append([p.val, target])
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
      const call = `obj.${m.name}(${args(m)})`;
      return `case ${i + 1}: ${m.result === 'void' ? `${call}; result.append(LCNull.value)` : `result.append(${call})`}`;
    });
    return `let count = lcNum()
    let obj = ${sig.name}(${args(sig.methods[0])})
    var result: [Any] = [LCNull.value]
    for _ in 0..<count {
        switch lcNum() {
        ${cases.join('\n        ')}
        default: break
        }
    }
    return result`;
  }
  const decls = sig.params.map(
    ({ type }, i) =>
      `${sig.kind === 'inputArray' && !i ? 'var' : 'let'} a${i}: ${typeName('swift', type)} = ${reads[type]}`,
  );
  const params = sig.params.map((_, i) => (sig.kind === 'inputArray' && !i ? '&a' : 'a') + i);
  const call = `Solution().${sig.name}(${params.join(', ')})`;
  const result = sig.mutates ? 'a0' : 'got';
  const out = ['nodeIndex', 'nodeVal'].includes(sig.kind)
    ? `lcIdentity(${result})`
    : ['list', 'tree', 'inputTree', 'randomList'].includes(sig.kind)
      ? `lcSerialize(${result})`
      : result;
  return `${sig.graph ? 'lcGraph()' : ''}
    ${decls.join('\n    ')}
    ${sig.mutates ? '' : 'let got = '}${call}
    return ${out}`;
}

export function source(sig, code) {
  return `${code}
${helpers}
${nodeHelpers(sig)}
private func lcTest() -> Any {
    ${body(sig)}
}
private let lcCases = lcNum()
for _ in 0..<lcCases {
    print("\\n@@JUDGE@@" + lcJSON(lcTest()))
}
`;
}
