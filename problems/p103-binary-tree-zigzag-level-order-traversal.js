// 103. 二叉树的锯齿形层序遍历
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

from collections import deque

def zigzagLevelOrder(root):
    q = deque([root]) if root else deque()
    ans = []
    while q:
        row = []
        for _ in range(len(q)):
            node = q.popleft()
            row.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        if len(ans) % 2:
            row.reverse()
        ans.append(row)
    return ans
`;

const javascript = `class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

function zigzagLevelOrder(root) {
    let level = root ? [root] : [];
    const ans = [];
    while (level.length) {
        const next = [], row = [];
        for (const node of level) {
            row.push(node.val);
            if (node.left) next.push(node.left);
            if (node.right) next.push(node.right);
        }
        ans.push(ans.length % 2 ? row.reverse() : row);
        level = next;
    }
    return ans;
}
`;

const cpp = `vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
    vector<vector<int>> ans;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        int n = q.size();
        vector<int> row(n);
        for (int i = 0; i < n; i++) {
            auto node = q.front(); q.pop();
            row[ans.size() % 2 ? n - 1 - i : i] = node->val;
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        ans.push_back(move(row));
    }
    return ans;
}
`;

export default {
  id: 103,
  title: "二叉树的锯齿形层序遍历",
  slug: "binary-tree-zigzag-level-order-traversal",
  difficulty: "medium",
  tags: ["二叉树", "广度优先搜索"],
  hints: ["先用普通层序遍历划分每一层。", "每一层开始前记住当前队列长度。", "子节点始终先左后右入队，只调整结果顺序。", "从第零层算起，奇数层反转后加入答案。"],
  functionName: "zigzagLevelOrder",
  compare: "exact",
  argSpec: [{"kind": "tree"}],
  description: `从根开始逐层返回二叉树的节点值。第一层从左到右，第二层从右到左，此后每层交换一次方向。输入以层序表示，null 表示空位置。

### 示例

- 输入：\`root = [3, 9, 20, null, null, 15, 7]\`，输出：\`[[3], [20, 9], [15, 7]]\`
- 输入：\`root = []\`，输出：\`[]\`

### 数据范围

节点数在 0 到 2000 之间，节点值在 −100 到 100 之间。

### ACM 模式输入输出格式

- 输入：第一行序列长度 n，第二行按层序写 n 个值，空位置用 null，省略末尾空位。空树 n 为 0。
- 输出：每层输出一行，行内数字以空格分隔。空树不输出内容。

ACM 输入示例：
\`\`\`
7
3 9 20 null null 15 7
\`\`\`

ACM 输出示例：
\`\`\`
3
20 9
15 7
\`\`\`
`,
  tests: [
    {"args": [[3, 9, 20, null, null, 15, 7]], "expected": [[3], [20, 9], [15, 7]]},
    {"args": [[]], "expected": []},
    {"args": [[1]], "expected": [[1]]},
    {"args": [[1, 2, 3, 4, null, null, 5]], "expected": [[1], [3, 2], [4, 5]]},
    {"args": [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], "expected": [[1], [3, 2], [4, 5, 6, 7], [10, 9, 8]]},
    {"args": [[0, null, -1, null, -2]], "expected": [[0], [-1], [-2]]},
    {"args": [[1, 1, 1, -1, 0, null, 1]], "expected": [[1], [1, 1], [-1, 0, 1]]},
    {"args": [[1, 2, 3, null, 4, 5, null, 6, null, null, 7]], "expected": [[1], [3, 2], [4, 5], [7, 6]]},
  ],
  acmTests: [
    {"input": "7\n3 9 20 null null 15 7\n", "output": "3\n20 9\n15 7\n"},
    {"input": "0\n\n", "output": "\n"},
    {"input": "1\n1\n", "output": "1\n"},
    {"input": "7\n1 2 3 4 null null 5\n", "output": "1\n3 2\n4 5\n"},
    {"input": "10\n1 2 3 4 5 6 7 8 9 10\n", "output": "1\n3 2\n4 5 6 7\n10 9 8\n"},
    {"input": "5\n0 null -1 null -2\n", "output": "0\n-1\n-2\n"},
    {"input": "7\n1 1 1 -1 0 null 1\n", "output": "1\n1 1\n-1 0 1\n"},
    {"input": "11\n1 2 3 null 4 5 null 6 null null 7\n", "output": "1\n3 2\n4 5\n7 6\n"},
  ],
  templates: {
    core: {
      python: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def zigzagLevelOrder(root):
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
 * @return {number[][]}
 */
function zigzagLevelOrder(root) {
    // TODO
}
`,
      cpp: `// 已提供 TreeNode (val, left, right)
vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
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
for level in zigzagLevelOrder(root):
    print(*level)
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
for (const row of zigzagLevelOrder(root)) console.log(row.join(' '));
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
    for (auto &row : zigzagLevelOrder(root)) {
        for (int i = 0; i < row.size(); i++) {
            if (i) cout << ' ';
            cout << row[i];
        }
        cout << '\\n';
    }
    return 0;
}
`,
    },
  },
  idea: "每轮取出固定数量的节点，奇数层整体反转。w 为最宽一层的节点数。",
  explanation: "下一层的天然顺序由本层的父节点顺序决定。遍历始终从左到右，输出时单独调整方向，每个节点只进出队列一次。\n\n队列先得到 [3]，再得到 [9,20]。这层输出 [20,9]，孩子仍按 15、7 入队，第三层就能直接输出 [15,7]。\n\n遍历一层之前先固定长度，否则本轮新入队的子节点也可能被处理。逐个在数组头部插入还可能造成平方级开销。",
};
