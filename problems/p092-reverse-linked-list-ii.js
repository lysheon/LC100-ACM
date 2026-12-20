// 92. 反转链表 II
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reverseBetween(head, left, right):
    pre = dummy = ListNode(0, head)
    for _ in range(left - 1):
        pre = pre.next
    tail = pre.next
    for _ in range(right - left):
        node = tail.next
        tail.next = node.next
        node.next = pre.next
        pre.next = node
    return dummy.next
`;

const javascript = `class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

function reverseBetween(head, left, right) {
    const dummy = new ListNode(0, head);
    let pre = dummy;
    for (let i = 1; i < left; i++) pre = pre.next;
    const tail = pre.next;
    for (let i = left; i < right; i++) {
        const node = tail.next;
        tail.next = node.next;
        node.next = pre.next;
        pre.next = node;
    }
    return dummy.next;
}
`;

const cpp = `ListNode* reverseBetween(ListNode* head, int left, int right) {
    ListNode dummy(0, head), *pre = &dummy;
    for (int i = 1; i < left; ++i) pre = pre->next;
    auto tail = pre->next;
    for (int i = left; i < right; ++i) {
        auto node = tail->next;
        tail->next = node->next;
        node->next = pre->next;
        pre->next = node;
    }
    return dummy.next;
}
`;

export default {
  id: 92,
  title: "反转链表 II",
  slug: "reverse-linked-list-ii",
  difficulty: "medium",
  tags: ["链表", "迭代"],
  hints: ["只改区间内和边界处的指针。", "加一个哨兵，使从头节点开始也有前驱。", "区间原来的第一个节点，最终成为这段的尾巴。", "反复摘下尾巴后面一个节点，插到区间最前面。"],
  functionName: "reverseBetween",
  compare: "exact",
  argSpec: [{"kind": "list"}, {"kind": "plain"}, {"kind": "plain"}],
  resultKind: "list",
  description: `把单链表中位置 left 到 right 的节点顺序反转，区间两端都包括在内。位置从 1 开始，返回新的头节点。请通过修改指针完成。

### 示例

- 输入：\`head = [1, 2, 3, 4, 5], left = 2, right = 4\`，输出：\`[1, 4, 3, 2, 5]\`
- 输入：\`head = [5], left = 1, right = 1\`，输出：\`[5]\`

### 数据范围

1 ≤ left ≤ right ≤ 链表长度 ≤ 500，节点值在 −500 到 500 之间。

### ACM 模式输入输出格式

- 输入：第一行链表长度 n，第二行 n 个节点值，第三行 left 和 right。
- 输出：一行按顺序输出节点值，以空格分隔。空链表输出空行。

ACM 输入示例：
\`\`\`
5
1 2 3 4 5
2 4
\`\`\`

ACM 输出示例：
\`\`\`
1 4 3 2 5
\`\`\`
`,
  tests: [
    {"args": [[1, 2, 3, 4, 5], 2, 4], "expected": [1, 4, 3, 2, 5]},
    {"args": [[5], 1, 1], "expected": [5]},
    {"args": [[1, 2], 1, 2], "expected": [2, 1]},
    {"args": [[3, -1, 3, 2], 1, 4], "expected": [2, 3, -1, 3]},
    {"args": [[8, 3, 4, 1], 1, 3], "expected": [4, 3, 8, 1]},
    {"args": [[1, 2, 3], 2, 3], "expected": [1, 3, 2]},
    {"args": [[4, 5, 6], 2, 2], "expected": [4, 5, 6]},
    {"args": [[1, 2, 3, 4, 5], 3, 5], "expected": [1, 2, 5, 4, 3]},
  ],
  acmTests: [
    {"input": "5\n1 2 3 4 5\n2 4\n", "output": "1 4 3 2 5\n"},
    {"input": "1\n5\n1 1\n", "output": "5\n"},
    {"input": "2\n1 2\n1 2\n", "output": "2 1\n"},
    {"input": "4\n3 -1 3 2\n1 4\n", "output": "2 3 -1 3\n"},
    {"input": "4\n8 3 4 1\n1 3\n", "output": "4 3 8 1\n"},
    {"input": "3\n1 2 3\n2 3\n", "output": "1 3 2\n"},
    {"input": "3\n4 5 6\n2 2\n", "output": "4 5 6\n"},
    {"input": "5\n1 2 3 4 5\n3 5\n", "output": "1 2 5 4 3\n"},
  ],
  templates: {
    core: {
      python: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reverseBetween(head, left, right):
    pass
`,
      javascript: `class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

/**
 * @param {ListNode} head
 * @param {number} left
 * @param {number} right
 * @return {ListNode}
 */
function reverseBetween(head, left, right) {
    // TODO
}
`,
      cpp: `// 已提供 ListNode (val, next)
ListNode* reverseBetween(ListNode* head, int left, int right) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "第一行链表长度 n，第二行 n 个节点值，第三行 left 和 right"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
def read_list():
    n = int(input())
    dummy = tail = ListNode()
    for x in map(int, input().split()):
        tail.next = ListNode(x)
        tail = tail.next
    return dummy.next

head = read_list()
left, right = map(int, input().split())
node = reverseBetween(head, left, right)
values = []
while node:
    values.append(node.val)
    node = node.next
print(*values)
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
function readList() {
    const n = Number(lines[pos++]);
    const values = lines[pos++].split(' ');
    let dummy = new ListNode(), tail = dummy;
    for (let i = 0; i < n; i++) {
        tail.next = new ListNode(Number(values[i]));
        tail = tail.next;
    }
    return dummy.next;
}

let pos = 0;
const head = readList();
const [left, right] = lines[pos].split(' ').map(Number);
const values = [];
for (let p = reverseBetween(head, left, right); p; p = p.next) values.push(p.val);
console.log(values.join(' '));
`,
      cpp: `${headers}struct ListNode {
    int val;
    ListNode *next;
    ListNode(int v = 0, ListNode *p = nullptr): val(v), next(p) {}
};

${cpp}
ListNode* readList() {
    int n, x;
    cin >> n;
    ListNode dummy, *tail = &dummy;
    while (n--) {
        cin >> x;
        tail = tail->next = new ListNode(x);
    }
    return dummy.next;
}

int main() {
    auto head = readList();
    int left;
    cin >> left;
    int right;
    cin >> right;
    for (auto p = reverseBetween(head, left, right); p; p = p->next) {
        cout << p->val << (p->next ? ' ' : '\\n');
    }
    return 0;
}
`,
    },
  },
  idea: "找到区间前驱，逐个把后继节点插到区间最前面。",
  explanation: "固定前驱和区间原首节点。把原首节点的后继摘下，插入前驱之后，每做一次翻转段就增加一个节点。\n\n反转 1→2→3→4→5 的第 2 到 4 位，先把 3 放在 2 前，再把 4 放在 3 前，得到 1→4→3→2→5。\n\n先保存被摘下的节点，再让原首节点跨过去。只操作 right − left 次，避免把区间外的节点也搬进来。",
};
