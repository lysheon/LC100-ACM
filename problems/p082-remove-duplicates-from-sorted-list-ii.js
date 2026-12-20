// 82. 删除排序链表中的重复元素 II
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def deleteDuplicates(head):
    pre = dummy = ListNode(0, head)
    while pre.next and pre.next.next:
        if pre.next.val == pre.next.next.val:
            x = pre.next.val
            while pre.next and pre.next.val == x:
                pre.next = pre.next.next
        else:
            pre = pre.next
    return dummy.next
`;

const javascript = `class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

function deleteDuplicates(head) {
    const dummy = new ListNode(0, head);
    let pre = dummy;
    while (pre.next && pre.next.next) {
        if (pre.next.val === pre.next.next.val) {
            const x = pre.next.val;
            while (pre.next && pre.next.val === x) pre.next = pre.next.next;
        } else pre = pre.next;
    }
    return dummy.next;
}
`;

const cpp = `ListNode* deleteDuplicates(ListNode* head) {
    ListNode dummy(0, head), *pre = &dummy;
    while (pre->next && pre->next->next) {
        if (pre->next->val == pre->next->next->val) {
            int x = pre->next->val;
            while (pre->next && pre->next->val == x)
                pre->next = pre->next->next;
        } else pre = pre->next;
    }
    return dummy.next;
}
`;

export default {
  id: 82,
  title: "删除排序链表中的重复元素 II",
  slug: "remove-duplicates-from-sorted-list-ii",
  difficulty: "medium",
  tags: ["链表", "双指针"],
  hints: ["相同的值在排序链表里一定相邻。", "一旦发现重复，就需要跳过整段。", "让前驱始终停在最后一个确认保留的节点上。", "用哨兵统一处理头部也要删除的情况。"],
  functionName: "deleteDuplicates",
  compare: "exact",
  argSpec: [{"kind": "list"}],
  resultKind: "list",
  description: `输入一条按非递减顺序排列的单链表。凡是出现至少两次的值，删除它对应的全部节点，只保留原链表中出现一次的值，返回剩余链表的头节点。

### 示例

- 输入：\`head = [1, 2, 3, 3, 4, 4, 5]\`，输出：\`[1, 2, 5]\`
- 输入：\`head = [1, 1, 1, 2, 3]\`，输出：\`[2, 3]\`

### 数据范围

链表长度在 0 到 300 之间，节点值在 −100 到 100 之间。

### ACM 模式输入输出格式

- 输入：第一行链表长度 n，第二行 n 个节点值。
- 输出：一行按顺序输出节点值，以空格分隔。空链表输出空行。

ACM 输入示例：
\`\`\`
7
1 2 3 3 4 4 5
\`\`\`

ACM 输出示例：
\`\`\`
1 2 5
\`\`\`
`,
  tests: [
    {"args": [[1, 2, 3, 3, 4, 4, 5]], "expected": [1, 2, 5]},
    {"args": [[1, 1, 1, 2, 3]], "expected": [2, 3]},
    {"args": [[]], "expected": []},
    {"args": [[1]], "expected": [1]},
    {"args": [[2, 2]], "expected": []},
    {"args": [[1, 2, 2]], "expected": [1]},
    {"args": [[1, 1, 2, 2]], "expected": []},
    {"args": [[-3, -3, -1, 0, 1, 1]], "expected": [-1, 0]},
    {"args": [[-1, 0, 1]], "expected": [-1, 0, 1]},
  ],
  acmTests: [
    {"input": "7\n1 2 3 3 4 4 5\n", "output": "1 2 5\n"},
    {"input": "5\n1 1 1 2 3\n", "output": "2 3\n"},
    {"input": "0\n\n", "output": "\n"},
    {"input": "1\n1\n", "output": "1\n"},
    {"input": "2\n2 2\n", "output": "\n"},
    {"input": "3\n1 2 2\n", "output": "1\n"},
    {"input": "4\n1 1 2 2\n", "output": "\n"},
    {"input": "6\n-3 -3 -1 0 1 1\n", "output": "-1 0\n"},
    {"input": "3\n-1 0 1\n", "output": "-1 0 1\n"},
  ],
  templates: {
    core: {
      python: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def deleteDuplicates(head):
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
 * @return {ListNode}
 */
function deleteDuplicates(head) {
    // TODO
}
`,
      cpp: `// 已提供 ListNode (val, next)
ListNode* deleteDuplicates(ListNode* head) {
    // TODO
    return {};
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
node = deleteDuplicates(head)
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
const values = [];
for (let p = deleteDuplicates(head); p; p = p.next) values.push(p.val);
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
    for (auto p = deleteDuplicates(head); p; p = p->next) {
        cout << p->val << (p->next ? ' ' : '\\n');
    }
    return 0;
}
`,
    },
  },
  idea: "遇到相邻相等的节点，记下该值，让前驱直接跨过整组。",
  explanation: "前驱的后继刚换成下一段的开头，还不知道新段是否重复。只有确认该段长度为一，才把前驱移到这个节点。\n\n在 1→2→3→3→4→4→5 中，前驱停在 2，先跨过两个 3，再跨过两个 4，最后连到 5。\n\n要删除重复值的所有副本，不能保留最后一个。空链表和整段删除后都可能没有头节点。",
};
