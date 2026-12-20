// 297. 二叉树的序列化与反序列化
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

class Codec:
    def serialize(self, root):
        out, stack = [], [root]
        while stack:
            p = stack.pop()
            if p is None:
                out.append('#')
            else:
                out.append(str(p.val))
                stack.extend([p.right, p.left])
        return ' '.join(out)

    def deserialize(self, data):
        dummy = TreeNode()
        slots = [(dummy, 'left')]
        for token in data.split():
            parent, side = slots.pop()
            if token == '#':
                continue
            p = TreeNode(int(token))
            setattr(parent, side, p)
            slots.extend([(p, 'right'), (p, 'left')])
        return dummy.left
`;

const javascript = `class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

class Codec {
    serialize(root) {
        const out = [], stack = [root];
        while (stack.length) {
            const p = stack.pop();
            if (!p) out.push('#');
            else {
                out.push(p.val);
                stack.push(p.right, p.left);
            }
        }
        return out.join(' ');
    }
    deserialize(data) {
        const dummy = new TreeNode(), slots = [[dummy, 'left']];
        for (const token of data.split(' ')) {
            const [parent, side] = slots.pop();
            if (token === '#') continue;
            const p = new TreeNode(Number(token));
            parent[side] = p;
            slots.push([p, 'right'], [p, 'left']);
        }
        return dummy.left;
    }
}
`;

const cpp = `class Codec {
public:
    string serialize(TreeNode* root) {
        string out;
        stack<TreeNode*> st;
        st.push(root);
        while (!st.empty()) {
            auto p = st.top(); st.pop();
            if (!out.empty()) out += ' ';
            if (!p) out += '#';
            else {
                out += to_string(p->val);
                st.push(p->right);
                st.push(p->left);
            }
        }
        return out;
    }
    TreeNode* deserialize(string data) {
        TreeNode* root = nullptr;
        stack<TreeNode**> slots;
        slots.push(&root);
        istringstream in(data);
        string token;
        while (in >> token) {
            auto slot = slots.top(); slots.pop();
            if (token == "#") continue;
            auto p = new TreeNode(stoi(token));
            *slot = p;
            slots.push(&p->right);
            slots.push(&p->left);
        }
        return root;
    }
};
`;

export default {
  id: 297,
  title: "二叉树的序列化与反序列化",
  slug: "serialize-and-deserialize-binary-tree",
  difficulty: "hard",
  tags: ["设计", "二叉树", "深度优先搜索", "广度优先搜索"],
  hints: ["只记录节点值不能区分缺左孩子和缺右孩子。", "把每个空孩子也写成一个独立标记。", "按根、左、右的次序写出各项，解码时按同样的次序消费。", "用栈保存未填的孩子位置，先压右侧再压左侧，避免深树递归溢出。"],
  functionName: "codecRoundTrip",
  compare: "exact",
  codec: true,
  argSpec: [{"kind": "tree"}],
  resultKind: "tree",
  description: `实现 serialize 和 deserialize，把二叉树编码为字符串并从字符串还原。核心模式可自定编码格式，判题器用独立实例依次调用两个方法，按节点值与树形比较还原结果。请勿依赖实例缓存。C 使用两个独立函数。题面中的树使用层序数组，null 表示缺失的子节点。ACM 模式为便于核对输出，约定使用带空标记的前序编码。

### 示例（核心模式，输出为还原后的树）

- 输入：\`root = [1, 2, 3, null, null, 4, 5]\`，输出：\`[1, 2, 3, null, null, 4, 5]\`
- 输入：\`root = []\`，输出：\`[]\`

### 数据范围

0 到 10000 个节点，值在 −1000 到 1000 之间。节点值可以重复。

### ACM 模式输入输出格式

- 输入：第一行序列长度 n，第二行按层序写 n 个值，空位置用 null，省略末尾空位。空树 n 为 0。
- 输出：第一行输出前序编码，空指针写作 #，各项用空格隔开。第二行将该编码反序列化，再输出还原树的层序序列，省略末尾空位，空树输出 null。

ACM 输入示例：
\`\`\`
7
1 2 3 null null 4 5
\`\`\`

ACM 输出示例：
\`\`\`
1 2 # # 3 4 # # 5 # #
1 2 3 null null 4 5
\`\`\`
`,
  tests: [
    {"args": [[1, 2, 3, null, null, 4, 5]], "expected": [1, 2, 3, null, null, 4, 5]},
    {"args": [[]], "expected": []},
    {"args": [[0]], "expected": [0]},
    {"args": [[-1, -1, -1]], "expected": [-1, -1, -1]},
    {"args": [[-1000, null, 1000]], "expected": [-1000, null, 1000]},
    {"args": [[1, 2, null, 3, null, 4]], "expected": [1, 2, null, 3, null, 4]},
    {"args": [[1, null, 2, null, 3, null, 4]], "expected": [1, null, 2, null, 3, null, 4]},
    {"args": [[0, 0, 0, null, 0, 0]], "expected": [0, 0, 0, null, 0, 0]},
    {"args": [[10, -11, 200, 33, null, null, -999, null, 7]], "expected": [10, -11, 200, 33, null, null, -999, null, 7]},
    {"args": [[1, 2, 3, 4, 5, 6, 7]], "expected": [1, 2, 3, 4, 5, 6, 7]},
  ],
  acmTests: [
    {"input": "7\n1 2 3 null null 4 5\n", "output": "1 2 # # 3 4 # # 5 # #\n1 2 3 null null 4 5\n"},
    {"input": "0\n\n", "output": "#\nnull\n"},
    {"input": "1\n0\n", "output": "0 # #\n0\n"},
    {"input": "3\n-1 -1 -1\n", "output": "-1 -1 # # -1 # #\n-1 -1 -1\n"},
    {"input": "3\n-1000 null 1000\n", "output": "-1000 # 1000 # #\n-1000 null 1000\n"},
    {"input": "6\n1 2 null 3 null 4\n", "output": "1 2 3 4 # # # # #\n1 2 null 3 null 4\n"},
    {"input": "7\n1 null 2 null 3 null 4\n", "output": "1 # 2 # 3 # 4 # #\n1 null 2 null 3 null 4\n"},
    {"input": "6\n0 0 0 null 0 0\n", "output": "0 0 # 0 # # 0 0 # # #\n0 0 0 null 0 0\n"},
    {"input": "9\n10 -11 200 33 null null -999 null 7\n", "output": "10 -11 33 # 7 # # # 200 # -999 # #\n10 -11 200 33 null null -999 null 7\n"},
    {"input": "7\n1 2 3 4 5 6 7\n", "output": "1 2 4 # # 5 # # 3 6 # # 7 # #\n1 2 3 4 5 6 7\n"},
  ],
  templates: {
    core: {
      python: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

class Codec:
    def serialize(self, root):
        pass

    def deserialize(self, data):
        pass
`,
      javascript: `class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

class Codec {
    serialize(root) {}
    deserialize(data) {}
}
`,
      typescript: `class TreeNode {
    constructor(public val = 0, public left: TreeNode | null = null, public right: TreeNode | null = null) {}
}

class Codec {
    serialize(root: TreeNode | null): string {
        return '';
    }

    deserialize(data: string): TreeNode | null {
        return null;
    }
}
`,
      cpp: `// 已提供 TreeNode (val, left, right)
class Codec {
public:
    string serialize(TreeNode* root) {
        return "";
    }

    TreeNode* deserialize(string data) {
        return nullptr;
    }
};
`,
      c: `// 已提供 struct TreeNode (val, left, right)
char* serialize(struct TreeNode* root) {
    return "";
}

struct TreeNode* deserialize(char* data) {
    return 0;
}
`,
      java: `// 已提供 TreeNode (val, left, right)
class Codec {
    public String serialize(TreeNode root) {
        return "";
    }

    public TreeNode deserialize(String data) {
        return null;
    }
}
`,
      go: `// 已提供 TreeNode (Val, Left, Right)
type Codec struct{}

func Constructor() Codec {
    return Codec{}
}

func (c *Codec) serialize(root *TreeNode) string {
    return ""
}

func (c *Codec) deserialize(data string) *TreeNode {
    return nil
}
`,
      rust: `// 已提供 TreeNode (val, left, right)
struct Codec {}

impl Codec {
    fn new() -> Self {
        Self {}
    }

    fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {
        String::new()
    }

    fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {
        None
    }
}
`,
      swift: `// 已提供 TreeNode (val, left, right)
class Codec {
    func serialize(_ root: TreeNode?) -> String {
        return ""
    }

    func deserialize(_ data: String) -> TreeNode? {
        return nil
    }
}
`,
    },
    acm: {"inputFormat": "第一行序列长度 n，第二行按层序写 n 个值，空位置用 null，省略末尾空位。空树 n 为 0"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
def read_tree():
    from collections import deque
    n = int(input())
    if not n:
        return None
    values = iter(input().split())
    root = TreeNode(int(next(values)))
    queue = deque([root])
    while queue:
        node = queue.popleft()
        for side in ('left', 'right'):
            x = next(values, 'null')
            if x != 'null':
                child = TreeNode(int(x))
                setattr(node, side, child)
                queue.append(child)
    return root

from collections import deque

data = Codec().serialize(read_tree())
print(data)
q = deque([Codec().deserialize(data)])
out = []
while q:
    p = q.popleft()
    out.append(str(p.val) if p else 'null')
    if p:
        q.extend([p.left, p.right])
while out and out[-1] == 'null':
    out.pop()
print(*(out or ['null']))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
function readTree() {
    const n = Number(lines[0]);
    if (!n) return null;
    const a = lines[1].split(' ');
    const root = new TreeNode(Number(a[0])), queue = [root];
    for (let i = 0, j = 1; j < n; i++) {
        for (const side of ['left', 'right']) {
            const x = a[j++];
            if (x != null && x !== 'null') {
                queue[i][side] = new TreeNode(Number(x));
                queue.push(queue[i][side]);
            }
        }
    }
    return root;
}

const data = new Codec().serialize(readTree());
console.log(data);
const q = [new Codec().deserialize(data)], out = [];
for (let i = 0; i < q.length; i++) {
    const p = q[i];
    out.push(p ? p.val : 'null');
    if (p) q.push(p.left, p.right);
}
while (out.at(-1) === 'null') out.pop();
console.log(out.join(' ') || 'null');
`,
      cpp: `${headers}struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    TreeNode(int v): val(v) {}
};

${cpp}
TreeNode* readTree() {
    int n, value;
    cin >> n;
    if (!n) return nullptr;
    cin >> value;
    TreeNode *root = new TreeNode(value);
    queue<TreeNode*> q;
    q.push(root);
    string x;
    while (!q.empty()) {
        auto p = q.front();
        q.pop();
        for (auto slot : {&p->left, &p->right}) {
            if (cin >> x && x != "null") {
                *slot = new TreeNode(stoi(x));
                q.push(*slot);
            }
        }
    }
    return root;
}

int main() {
    string data = Codec().serialize(readTree());
    cout << data << '\\n';
    queue<TreeNode*> q;
    q.push(Codec().deserialize(data));
    vector<string> out;
    while (!q.empty()) {
        auto p = q.front(); q.pop();
        out.push_back(p ? to_string(p->val) : "null");
        if (p) { q.push(p->left); q.push(p->right); }
    }
    while (out.size() > 1 && out.back() == "null") out.pop_back();
    for (int i = 0; i < out.size(); ++i) {
        if (i) cout << ' ';
        cout << out[i];
    }
    cout << '\\n';
    return 0;
}
`,
    },
  },
  idea: "编码时把空孩子写成 #，解码时用待填位置栈消费每个标记，深树也能处理。",
  explanation: "从一个待填的根位置开始。数字占用一个位置并增加左右两个位置，空标记只消耗一个位置。所有位置都填完时树恰好还原，不需要搜索分隔点。\n\n根为 1、只有右孩子 2 时，前序编码为 1 # 2 # #。第一个 # 填到根的左侧，2 填到右侧，最后两个 # 说明 2 是叶子。\n\n不能省略前序中的空标记，也不能逐字符解析多位数和负数。核心模式可以自选格式，ACM 的两行结果要按规定输出。",
};
