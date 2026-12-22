import { typeName } from '../../engine/signature.js';

const read = {
  number: 'num()',
  string: 'str()',
  'number[]': 'ints()',
  'number[][]': 'matrix()',
  'string[]': 'strings()',
  'character[][]': 'chars()',
  ListNode: 'nodes[num()]',
  TreeNode: 'nodes[num()]',
  Node: 'nodes[num()]',
  'ListNode[]': 'lists()',
};

const helpers = String.raw`
  static final java.util.Scanner input = new java.util.Scanner(new java.io.BufferedInputStream(System.in));
  static int num() { return input.nextInt(); }
  static String str() {
    byte[] b = new byte[num()];
    for (int i = 0; i < b.length; i++) b[i] = (byte) num();
    return new String(b, java.nio.charset.StandardCharsets.UTF_8);
  }
  static int[] ints() {
    int[] a = new int[num()];
    for (int i = 0; i < a.length; i++) a[i] = num();
    return a;
  }
  static int[][] matrix() {
    int[][] a = new int[num()][];
    for (int i = 0; i < a.length; i++) a[i] = ints();
    return a;
  }
  static String[] strings() {
    String[] a = new String[num()];
    for (int i = 0; i < a.length; i++) a[i] = str();
    return a;
  }
  static char[][] chars() {
    char[][] a = new char[num()][];
    for (int i = 0; i < a.length; i++) a[i] = str().toCharArray();
    return a;
  }
  static String json(Object x) {
    if (x == null || x instanceof Number || x instanceof Boolean) return String.valueOf(x);
    if (x instanceof String s) {
      StringBuilder b = new StringBuilder("\"");
      for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (c == '"' || c == '\\') b.append('\\').append(c);
        else if (c < 32) b.append(String.format("\\u%04x", (int)c));
        else b.append(c);
      }
      return b.append('"').toString();
    }
    java.util.StringJoiner j = new java.util.StringJoiner(",", "[", "]");
    if (x instanceof Iterable<?> a) {
      for (Object item : a) j.add(json(item));
    } else {
      for (int i = 0; i < java.lang.reflect.Array.getLength(x); i++) j.add(json(java.lang.reflect.Array.get(x, i)));
    }
    return j.toString();
  }
`;

function nodeClass({ node }) {
  if (!node) return '';
  const fields = node === 'TreeNode' ? 'left, right' : node === 'Node' ? 'next, random' : 'next';
  return `class ${node} {
  public int val;
  public ${node} ${fields};
  public ${node}() {}
  public ${node}(int val) { this.val = val; }
  ${node === 'ListNode' ? 'public ListNode(int v, ListNode n) { val = v; next = n; }' : ''}
  ${node === 'TreeNode' ? 'public TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; }' : ''}
}`;
}

function nodeHelpers(sig) {
  const { node, kind } = sig;
  let code = '';
  if (sig.graph)
    code += `
  static ${node}[] nodes;
  static int[][] rows;
  static void graph() {
    nodes = new ${node}[num() + 1];
    rows = new int[nodes.length][3];
    for (int i = 1; i < nodes.length; i++) {
      rows[i] = new int[]{num(), num(), num()};
      nodes[i] = new ${node}(rows[i][0]);
    }
    for (int i = 1; i < nodes.length; i++) {
      nodes[i].${node === 'TreeNode' ? 'left' : 'next'} = nodes[rows[i][1]];
      ${node === 'ListNode' ? '' : `nodes[i].${node === 'TreeNode' ? 'right' : 'random'} = nodes[rows[i][2]];`}
    }
  }
  static int identity(${node} p) {
    for (int i = 0; i < nodes.length; i++) if (nodes[i] == p) return i;
    return -1;
  }
`;
  if (sig.params?.some(p => p.type === 'ListNode[]'))
    code += `
  static ListNode[] lists() {
    ListNode[] a = new ListNode[num()];
    for (int i = 0; i < a.length; i++) a[i] = nodes[num()];
    return a;
  }
`;
  if (kind === 'list' || kind === 'tree' || kind === 'inputTree')
    code += `
  static Object serialize(${node} head) {
    java.util.List<Integer> result = new java.util.ArrayList<>();
    java.util.List<${node}> q = new java.util.ArrayList<>();
    java.util.Set<${node}> seen = java.util.Collections.newSetFromMap(new java.util.IdentityHashMap<>());
    q.add(head);
    for (int i = 0; i < q.size(); i++) {
      ${node} p = q.get(i);
      if (p == null) { ${node === 'TreeNode' ? 'result.add(null);' : ''} continue; }
      if (!seen.add(p) || seen.size() > 100000) throw new IllegalArgumentException("节点重复或过多");
      result.add(p.val);
      ${node === 'TreeNode' ? 'q.add(p.left); q.add(p.right);' : 'q.add(p.next);'}
    }
    return result;
  }
`;
  if (kind === 'randomList')
    code += `
  static Object serialize(Node head) {
    java.util.Set<Node> orig = java.util.Collections.newSetFromMap(new java.util.IdentityHashMap<>());
    for (int i = 1; i < nodes.length; i++) {
      Node p = nodes[i];
      orig.add(p);
      if (p.val != rows[i][0] || p.next != nodes[rows[i][1]] || p.random != nodes[rows[i][2]])
        throw new IllegalArgumentException("调用后不得修改输入链表");
    }
    java.util.Map<Node, Integer> ids = new java.util.IdentityHashMap<>();
    for (Node p = head; p != null; p = p.next) {
      if (orig.contains(p)) throw new IllegalArgumentException("必须返回由全新节点组成的深拷贝");
      if (ids.size() >= 100000 || ids.put(p, ids.size()) != null) throw new IllegalArgumentException("链表包含环或过长");
    }
    java.util.List<Object> result = new java.util.ArrayList<>();
    for (Node p = head; p != null; p = p.next) {
      if (p.random != null && !ids.containsKey(p.random)) throw new IllegalArgumentException("随机指针必须指向复制链表内部");
      result.add(new Object[]{p.val, ids.get(p.random)});
    }
    return result;
  }
`;
  return code;
}

function body(sig) {
  if (sig.methods) {
    const args = m => m.params.map(p => read[p.type]).join(', ');
    const cases = sig.methods.slice(1).map((m, i) => {
      const call = `obj.${m.name}(${args(m)})`;
      return `case ${i + 1} -> ${m.result === 'void' ? `{ ${call}; result.add(null); }` : `result.add(${call});`}`;
    });
    return `int count = num();
    var obj = new ${sig.name}(${args(sig.methods[0])});
    java.util.List<Object> result = new java.util.ArrayList<>();
    result.add(null);
    for (int i = 0; i < count; i++) switch (num()) {
      ${cases.join('\n      ')}
    }
    return result;`;
  }
  const decls = sig.params.map(({ type }, i) => `${typeName('java', type)} a${i} = ${read[type]};`);
  const args = sig.params.map(({ name }, i) =>
    sig.id === 139 && name === 'wordDict' ? `java.util.Arrays.asList(a${i})` : 'a' + i,
  );
  const call = `new Solution().${sig.name}(${args.join(', ')})`;
  const result = sig.mutates ? 'a0' : 'got';
  const out = ['nodeIndex', 'nodeVal'].includes(sig.kind)
    ? `identity(${result})`
    : ['list', 'tree', 'inputTree', 'randomList'].includes(sig.kind)
      ? `serialize(${result})`
      : result;
  return `${sig.graph ? 'graph();' : ''}
    ${decls.join('\n    ')}
    ${sig.mutates ? '' : 'var got = '}${call};
    return ${out};`;
}

export function source(sig, code) {
  const user = code.replace(
    /^([ \t]*)public(\s+(?:final\s+)?class\s+(?:Solution|LRUCache|MinStack|Trie|MedianFinder|MyQueue|Codec)\b)/gm,
    '$1$2',
  );
  // 和首行放在同一行，保留 javac 报告的用户代码行号。
  return `import java.util.*; ${user}
${nodeClass(sig)}
class Main {
${helpers}
${nodeHelpers(sig)}
  static Object test() throws Exception {
    ${body(sig)}
  }
  public static void main(String[] args) {
    for (int count = num(); count > 0; count--) {
      try {
        String result = json(test());
        System.out.println("\\n@@JUDGE@@" + result);
      } catch (Throwable e) {
        System.out.println("\\n@@JUDGE@@ " + "{\\"error\\":" + json(e.toString()) + "}");
        return;
      }
    }
  }
}
`;
}
