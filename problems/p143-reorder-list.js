// 143. 重排链表
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reorderList(head):
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    cur, slow.next = slow.next, None
    right = None
    while cur:
        nxt = cur.next
        cur.next = right
        right, cur = cur, nxt
    while right:
        a, b = head.next, right.next
        head.next, right.next = right, a
        head, right = a, b
`;

const javascript = `class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

function reorderList(head) {
    let slow = head, fast = head;
    while (fast.next && fast.next.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    let cur = slow.next, right = null;
    slow.next = null;
    while (cur) {
        const next = cur.next;
        cur.next = right;
        right = cur;
        cur = next;
    }
    while (right) {
        const a = head.next, b = right.next;
        head.next = right;
        right.next = a;
        head = a;
        right = b;
    }
}
`;

const cpp = `void reorderList(ListNode* head) {
    auto slow = head, fast = head;
    while (fast->next && fast->next->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    auto cur = slow->next;
    slow->next = nullptr;
    ListNode* right = nullptr;
    while (cur) {
        auto next = cur->next;
        cur->next = right;
        right = cur;
        cur = next;
    }
    while (right) {
        auto a = head->next, b = right->next;
        head->next = right;
        right->next = a;
        head = a;
        right = b;
    }
}
`;

export default {
  id: 143,
  title: "重排链表",
  slug: "reorder-list",
  difficulty: "medium",
  tags: ["链表", "双指针", "递归"],
  hints: ["想一想怎样依次取出链表末尾的节点。", "快慢指针找到前半段的末尾。", "切开两段，把后半段单独反转。", "每次保存两个后继，再交替连接前后两段。"],
  functionName: "reorderList",
  compare: "exact",
  argSpec: [{"kind": "list"}],
  resultKind: "inputList",
  description: `将单链表按首、尾、次首、次尾的顺序重新连接，直到用完所有节点。只改链接，不能改节点值。原头节点保持不变，判题器读取修改后的链表，无需返回值。

### 示例

- 输入：\`head = [1, 2, 3, 4]\`，输出：\`[1, 4, 2, 3]\`
- 输入：\`head = [1, 2, 3, 4, 5]\`，输出：\`[1, 5, 2, 4, 3]\`

### 数据范围

节点数在 1 到 50000 之间，节点值在 1 到 1000 之间。

### ACM 模式输入输出格式

- 输入：第一行链表长度 n，第二行 n 个节点值。
- 输出：一行按顺序输出节点值，以空格分隔。空链表输出空行。

ACM 输入示例：
\`\`\`
4
1 2 3 4
\`\`\`

ACM 输出示例：
\`\`\`
1 4 2 3
\`\`\`
`,
  tests: [
    {"args": [[1, 2, 3, 4]], "expected": [1, 4, 2, 3]},
    {"args": [[1, 2, 3, 4, 5]], "expected": [1, 5, 2, 4, 3]},
    {"args": [[8]], "expected": [8]},
    {"args": [[6, 9]], "expected": [6, 9]},
    {"args": [[1, 2, 3]], "expected": [1, 3, 2]},
    {"args": [[1, 1, 2, 2]], "expected": [1, 2, 1, 2]},
    {"args": [[2, 8, 9, 3, 1, 6, 7]], "expected": [2, 7, 8, 6, 9, 1, 3]},
    {"args": [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]], "expected": [1, 16, 2, 15, 3, 14, 4, 13, 5, 12, 6, 11, 7, 10, 8, 9]},
  ],
  acmTests: [
    {"input": "4\n1 2 3 4\n", "output": "1 4 2 3\n"},
    {"input": "5\n1 2 3 4 5\n", "output": "1 5 2 4 3\n"},
    {"input": "1\n8\n", "output": "8\n"},
    {"input": "2\n6 9\n", "output": "6 9\n"},
    {"input": "3\n1 2 3\n", "output": "1 3 2\n"},
    {"input": "4\n1 1 2 2\n", "output": "1 2 1 2\n"},
    {"input": "7\n2 8 9 3 1 6 7\n", "output": "2 7 8 6 9 1 3\n"},
    {"input": "16\n1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16\n", "output": "1 16 2 15 3 14 4 13 5 12 6 11 7 10 8 9\n"},
  ],
  templates: {
    core: {
      python: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reorderList(head):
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
 * @return {void}
 */
function reorderList(head) {
    // TODO
}
`,
      cpp: `// 已提供 ListNode (val, next)
void reorderList(ListNode* head) {
    // TODO
}
`,
    },
    acm: {"inputFormat": "第一行链表长度 n，第二行 n 个节点值"},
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
reorderList(head)
node = head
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
reorderList(head);
const values = [];
for (let p = head; p; p = p.next) values.push(p.val);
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
    reorderList(head);
    for (auto p = head; p; p = p->next) {
        cout << p->val << (p->next ? ' ' : '\\n');
    }
    return 0;
}
`,
    },
  },
  idea: "先定位中点，反转后半段，再逐个插入前半段的节点间隙。",
  explanation: "让前段至少和后段一样长。后段反转后，两个头指针分别代表下一个首节点和尾节点。交错拼接到后段用完为止。\n\n1→2→3→4→5 拆为 1→2→3 和 4→5。反转后段，再把 5 插在 1 后、4 插在 2 后，3 自然成为结尾。\n\n找到中点后先断开两段，否则拼接时可能成环。只返回一条新链表不会修改传入的头节点。",
};
