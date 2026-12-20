// 445. 两数相加 II
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def addTwoNumbers(l1, l2):
    def digits(p):
        a = []
        while p:
            a.append(p.val)
            p = p.next
        return a
    a, b = digits(l1), digits(l2)
    head, carry = None, 0
    while a or b or carry:
        if a:
            carry += a.pop()
        if b:
            carry += b.pop()
        carry, d = divmod(carry, 10)
        head = ListNode(d, head)
    return head
`;

const javascript = `class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

function addTwoNumbers(l1, l2) {
    const a = [], b = [];
    for (let p = l1; p; p = p.next) a.push(p.val);
    for (let p = l2; p; p = p.next) b.push(p.val);
    let head = null, carry = 0;
    while (a.length || b.length || carry) {
        const v = (a.pop() ?? 0) + (b.pop() ?? 0) + carry;
        head = new ListNode(v % 10, head);
        carry = Math.floor(v / 10);
    }
    return head;
}
`;

const cpp = `ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
    stack<int> a, b;
    for (; l1; l1 = l1->next) a.push(l1->val);
    for (; l2; l2 = l2->next) b.push(l2->val);
    int carry = 0;
    ListNode* head = nullptr;
    while (!a.empty() || !b.empty() || carry) {
        if (!a.empty()) { carry += a.top(); a.pop(); }
        if (!b.empty()) { carry += b.top(); b.pop(); }
        head = new ListNode(carry % 10, head);
        carry /= 10;
    }
    return head;
}
`;

export default {
  id: 445,
  title: "两数相加 II",
  slug: "add-two-numbers-ii",
  difficulty: "medium",
  tags: ["链表", "栈", "数学"],
  hints: ["进位从低位传向高位，但链表是高位在前。", "使用两个栈分别保存两串数字。", "弹出两个栈顶相加，短的一边视为零。", "把本位结果插到答案头部，末尾仍有进位就再插一位。"],
  functionName: "addTwoNumbers",
  compare: "exact",
  argSpec: [{"kind": "list"}, {"kind": "list"}],
  resultKind: "list",
  description: `两条非空单链表按高位到低位存放两个非负整数的十进制数字。求和并按同样的顺序返回一条链表。尝试在不反转输入链表的前提下完成。

### 示例

- 输入：\`l1 = [7, 2, 4, 3], l2 = [5, 6, 4]\`，输出：\`[7, 8, 0, 7]\`
- 输入：\`l1 = [2, 4, 3], l2 = [5, 6, 4]\`，输出：\`[8, 0, 7]\`

### 数据范围

每条链表有 1 到 100 个节点，每个节点只含一个数字。除零本身外没有前导零。

### ACM 模式输入输出格式

- 输入：两组链表，每组第一行是长度，第二行是空格分隔的节点值。
- 输出：一行按顺序输出节点值，以空格分隔。空链表输出空行。

ACM 输入示例：
\`\`\`
4
7 2 4 3
3
5 6 4
\`\`\`

ACM 输出示例：
\`\`\`
7 8 0 7
\`\`\`
`,
  tests: [
    {"args": [[7, 2, 4, 3], [5, 6, 4]], "expected": [7, 8, 0, 7]},
    {"args": [[2, 4, 3], [5, 6, 4]], "expected": [8, 0, 7]},
    {"args": [[1, 1], [1, 2, 3]], "expected": [1, 3, 4]},
    {"args": [[9, 9, 9], [1]], "expected": [1, 0, 0, 0]},
    {"args": [[0], [0]], "expected": [0]},
    {"args": [[0], [1, 7]], "expected": [1, 7]},
    {"args": [[1], [9]], "expected": [1, 0]},
    {"args": [[9], [9]], "expected": [1, 8]},
    {"args": [[1, 2, 3], [4, 5, 6]], "expected": [5, 7, 9]},
    {"args": [[1, 0, 0, 0], [1, 0, 0, 0]], "expected": [2, 0, 0, 0]},
    {"args": [[9, 9, 9, 9, 9, 9, 9], [9, 9, 9]], "expected": [1, 0, 0, 0, 0, 9, 9, 8]},
    {"args": [[1, 0, 0, 0], [1]], "expected": [1, 0, 0, 1]},
  ],
  acmTests: [
    {"input": "4\n7 2 4 3\n3\n5 6 4\n", "output": "7 8 0 7\n"},
    {"input": "3\n2 4 3\n3\n5 6 4\n", "output": "8 0 7\n"},
    {"input": "2\n1 1\n3\n1 2 3\n", "output": "1 3 4\n"},
    {"input": "3\n9 9 9\n1\n1\n", "output": "1 0 0 0\n"},
    {"input": "1\n0\n1\n0\n", "output": "0\n"},
    {"input": "1\n0\n2\n1 7\n", "output": "1 7\n"},
    {"input": "1\n1\n1\n9\n", "output": "1 0\n"},
    {"input": "1\n9\n1\n9\n", "output": "1 8\n"},
    {"input": "3\n1 2 3\n3\n4 5 6\n", "output": "5 7 9\n"},
    {"input": "4\n1 0 0 0\n4\n1 0 0 0\n", "output": "2 0 0 0\n"},
    {"input": "7\n9 9 9 9 9 9 9\n3\n9 9 9\n", "output": "1 0 0 0 0 9 9 8\n"},
    {"input": "4\n1 0 0 0\n1\n1\n", "output": "1 0 0 1\n"},
  ],
  templates: {
    core: {
      python: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def addTwoNumbers(l1, l2):
    pass
`,
      javascript: `class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

/**
 * @param {ListNode} l1
 * @param {ListNode} l2
 * @return {ListNode}
 */
function addTwoNumbers(l1, l2) {
    // TODO
}
`,
      cpp: `// 已提供 ListNode (val, next)
ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "两组链表，每组第一行是长度，第二行是空格分隔的节点值"},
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

l1 = read_list()
l2 = read_list()
node = addTwoNumbers(l1, l2)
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
const l1 = readList();
const l2 = readList();
const values = [];
for (let p = addTwoNumbers(l1, l2); p; p = p.next) values.push(p.val);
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
    auto l1 = readList();
    auto l2 = readList();
    for (auto p = addTwoNumbers(l1, l2); p; p = p->next) {
        cout << p->val << (p->next ? ' ' : '\\n');
    }
    return 0;
}
`,
    },
  },
  idea: "用栈把输入转换为低位先出，取余后把结果节点接在答案前面。",
  explanation: "栈先弹出低位。每次算出的新位都比已有结果更高，所以直接在结果头部插入一个节点便能保持高位在前。\n\n7243 与 564 从右到左计算，3+4 得 7，4+6 得 0 进 1，2+5+1 得 8，最后补 7，结果为 7807。\n\n两个栈的长度可能不同。栈都空后仍要检查进位，例如 9+1 还要新建最高位 1。",
};
