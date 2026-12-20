// 110. 平衡二叉树
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def isBalanced(root):
    stack, heights = [(root, False)], []
    while stack:
        p, visited = stack.pop()
        if not p:
            heights.append(0)
        elif not visited:
            stack.extend([(p, True), (p.right, False), (p.left, False)])
        else:
            r, l = heights.pop(), heights.pop()
            if abs(l - r) > 1:
                return False
            heights.append(max(l, r) + 1)
    return True
`;

const javascript = `class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

function isBalanced(root) {
    const stack = [[root, false]], heights = [];
    while (stack.length) {
        const [p, visited] = stack.pop();
        if (!p) heights.push(0);
        else if (!visited) stack.push([p, true], [p.right, false], [p.left, false]);
        else {
            const r = heights.pop(), l = heights.pop();
            if (Math.abs(l - r) > 1) return false;
            heights.push(1 + Math.max(l, r));
        }
    }
    return true;
}
`;

const cpp = `int height(TreeNode* p) {
    if (!p) return 0;
    int l = height(p->left);
    if (l < 0) return -1;
    int r = height(p->right);
    if (r < 0 || abs(l - r) > 1) return -1;
    return 1 + max(l, r);
}

bool isBalanced(TreeNode* root) {
    return height(root) >= 0;
}
`;

export default {
  id: 110,
  title: "平衡二叉树",
  slug: "balanced-binary-tree",
  difficulty: "easy",
  tags: ["二叉树", "深度优先搜索"],
  hints: ["需要检查每个子树，单看根节点不够。", "计算高度前必须先拿到两个孩子的高度。", "后序遍历能让父节点复用孩子的计算结果。", "发现任意高度差超过一时，可直接报告不平衡。"],
  functionName: "isBalanced",
  compare: "exact",
  argSpec: [{"kind": "tree"}],
  description: `判断二叉树是否高度平衡。树中每个节点的左右子树高度差的绝对值都必须不超过 1。空树也是平衡树。输入采用层序表示，null 表示空位置。

### 示例

- 输入：\`root = [3, 9, 20, null, null, 15, 7]\`，输出：\`true\`
- 输入：\`root = [1, 2, 2, 3, 3, null, null, 4, 4]\`，输出：\`false\`

### 数据范围

节点数为 0 到 5000，节点值在 −10000 到 10000 之间。

### ACM 模式输入输出格式

- 输入：第一行序列长度 n，第二行按层序写 n 个值，空位置用 null，省略末尾空位。空树 n 为 0。
- 输出：输出小写 true 或 false。

ACM 输入示例：
\`\`\`
7
3 9 20 null null 15 7
\`\`\`

ACM 输出示例：
\`\`\`
true
\`\`\`
`,
  tests: [
    {"args": [[3, 9, 20, null, null, 15, 7]], "expected": true},
    {"args": [[1, 2, 2, 3, 3, null, null, 4, 4]], "expected": false},
    {"args": [[]], "expected": true},
    {"args": [[0]], "expected": true},
    {"args": [[1, 2]], "expected": true},
    {"args": [[1, null, 2, null, 3]], "expected": false},
    {"args": [[1, 2, 3, 4, null, null, 5, 6, null, null, 7]], "expected": false},
    {"args": [[1, 1, 1, 1, 1, 1, 1]], "expected": true},
    {"args": [[1, 2, 3, null, 4, 5]], "expected": true},
    {"args": [[-1, -2, null, -3]], "expected": false},
  ],
  acmTests: [
    {"input": "7\n3 9 20 null null 15 7\n", "output": "true\n"},
    {"input": "9\n1 2 2 3 3 null null 4 4\n", "output": "false\n"},
    {"input": "0\n\n", "output": "true\n"},
    {"input": "1\n0\n", "output": "true\n"},
    {"input": "2\n1 2\n", "output": "true\n"},
    {"input": "5\n1 null 2 null 3\n", "output": "false\n"},
    {"input": "11\n1 2 3 4 null null 5 6 null null 7\n", "output": "false\n"},
    {"input": "7\n1 1 1 1 1 1 1\n", "output": "true\n"},
    {"input": "6\n1 2 3 null 4 5\n", "output": "true\n"},
    {"input": "4\n-1 -2 null -3\n", "output": "false\n"},
  ],
  templates: {
    core: {
      python: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def isBalanced(root):
    pass
`,
      javascript: `class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

/**
 * @param {TreeNode} root
 * @return {boolean}
 */
function isBalanced(root) {
    // TODO
}
`,
      cpp: `// 已提供 TreeNode (val, left, right)
bool isBalanced(TreeNode* root) {
    // TODO
    return {};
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

root = read_tree()
print(str(isBalanced(root)).lower())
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

const root = readTree();
console.log(isBalanced(root));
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
    auto root = readTree();
    cout << boolalpha << isBalanced(root);
    return 0;
}
`,
    },
  },
  idea: "重访节点时弹出两侧高度，检查差值并把自己的高度压栈。h 是树高。",
  explanation: "把高度作为后序遍历的返回信息。空子树高度为零，非空树取两侧较大值再加一。在得到两侧高度时立即检查高度差。\n\n[3,9,20,null,null,15,7] 的叶子高度为 1，节点 20 高度为 2。根两侧高度相差 1，各子树也符合条件。\n\n即使根的左右高度相同，也可能某个子树内部失衡。深链还可能超过递归深度，可用显式栈。",
};
