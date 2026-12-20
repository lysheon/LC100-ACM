// 232. 用栈实现队列
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `class MyQueue:
    def __init__(self):
        self.ins, self.out = [], []

    def push(self, x):
        self.ins.append(x)

    def peek(self):
        if not self.out:
            while self.ins:
                self.out.append(self.ins.pop())
        return self.out[-1]

    def pop(self):
        self.peek()
        return self.out.pop()

    def empty(self):
        return not self.ins and not self.out
`;

const javascript = `class MyQueue {
    constructor() {
        this.ins = [];
        this.out = [];
    }
    push(x) {
        this.ins.push(x);
    }
    peek() {
        if (!this.out.length)
            while (this.ins.length) this.out.push(this.ins.pop());
        return this.out.at(-1);
    }
    pop() {
        this.peek();
        return this.out.pop();
    }
    empty() {
        return !this.ins.length && !this.out.length;
    }
}
`;

const cpp = `class MyQueue {
    stack<int> ins, out;
public:
    void push(int x) { ins.push(x); }
    int peek() {
        if (out.empty()) {
            while (!ins.empty()) {
                out.push(ins.top());
                ins.pop();
            }
        }
        return out.top();
    }
    int pop() {
        int x = peek();
        out.pop();
        return x;
    }
    bool empty() { return ins.empty() && out.empty(); }
};
`;

export default {
  id: 232,
  title: "用栈实现队列",
  slug: "implement-queue-using-stacks",
  difficulty: "easy",
  tags: ["设计", "栈", "队列"],
  hints: ["栈的弹出顺序与进入顺序相反。", "把一个栈里的元素全部倒进另一个栈，顺序正好反过来。", "一个栈收新元素，另一个栈负责取队首。", "只有取出栈为空时才倒入，判空需同时检查两个栈。"],
  design: true,
  className: "MyQueue",
  compare: "exact",
  description: `只用两个栈实现先进先出队列 MyQueue。push(x) 将 x 放到队尾，peek() 查看队首，pop() 取出并返回队首，empty() 返回队列是否为空。只能使用栈顶读写、判空和取大小等栈操作。核心模式用操作名和参数两组数组表示调用过程，构造和插入对应 null。

### 示例

- 输入：\`["MyQueue", "push", "push", "peek", "pop", "empty"]，[[], [1], [2], [], [], []]\`，输出：\`[null, null, null, 1, 1, false]\`
- 输入：\`["MyQueue", "empty", "push", "pop", "empty"]，[[], [], [5], [], []]\`，输出：\`[null, true, null, 5, true]\`

### 数据范围

最多 100 次操作，1 ≤ x ≤ 9。只在队列非空时调用 pop 或 peek。

### ACM 模式输入输出格式

- 输入：第一行操作数 q，随后 q 行各为 push x、peek、pop 或 empty，队列初始为空。
- 输出：每次 peek、pop 或 empty 各输出一行，布尔值写作 true 或 false。

ACM 输入示例：
\`\`\`
5
push 1
push 2
peek
pop
empty
\`\`\`

ACM 输出示例：
\`\`\`
1
1
false
\`\`\`
`,
  tests: [
    {"ops": ["MyQueue", "push", "push", "peek", "pop", "empty"], "params": [[], [1], [2], [], [], []], "expected": [null, null, null, 1, 1, false]},
    {"ops": ["MyQueue", "empty", "push", "pop", "empty"], "params": [[], [], [5], [], []], "expected": [null, true, null, 5, true]},
    {"ops": ["MyQueue", "push", "push", "push", "peek", "peek", "push", "pop", "push", "pop", "pop", "pop", "peek", "empty", "pop", "empty"], "params": [[], [1], [2], [3], [], [], [4], [], [5], [], [], [], [], [], [], []], "expected": [null, null, null, null, 1, 1, null, 1, null, 2, 3, 4, 5, false, 5, true]},
    {"ops": ["MyQueue", "push", "push", "pop", "peek", "pop", "empty"], "params": [[], [9], [9], [], [], [], []], "expected": [null, null, null, 9, 9, 9, true]},
    {"ops": ["MyQueue", "push", "empty", "push", "pop", "push", "peek", "pop", "pop"], "params": [[], [3], [], [1], [], [4], [], [], []], "expected": [null, null, false, null, 3, null, 1, 1, 4]},
    {"ops": ["MyQueue", "push", "push", "push", "push", "push", "push", "push", "push", "push", "pop", "pop", "pop", "pop", "pop", "pop", "pop", "pop", "pop", "empty"], "params": [[], [1], [2], [3], [4], [5], [6], [7], [8], [9], [], [], [], [], [], [], [], [], [], []], "expected": [null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, true]},
    {"ops": ["MyQueue", "push", "push"], "params": [[], [2], [1]], "expected": [null, null, null]},
    {"ops": ["MyQueue", "empty", "empty"], "params": [[], [], []], "expected": [null, true, true]},
  ],
  acmTests: [
    {"input": "5\npush 1\npush 2\npeek\npop\nempty\n", "output": "1\n1\nfalse\n"},
    {"input": "4\nempty\npush 5\npop\nempty\n", "output": "true\n5\ntrue\n"},
    {"input": "15\npush 1\npush 2\npush 3\npeek\npeek\npush 4\npop\npush 5\npop\npop\npop\npeek\nempty\npop\nempty\n", "output": "1\n1\n1\n2\n3\n4\n5\nfalse\n5\ntrue\n"},
    {"input": "6\npush 9\npush 9\npop\npeek\npop\nempty\n", "output": "9\n9\n9\ntrue\n"},
    {"input": "8\npush 3\nempty\npush 1\npop\npush 4\npeek\npop\npop\n", "output": "false\n3\n1\n1\n4\n"},
    {"input": "19\npush 1\npush 2\npush 3\npush 4\npush 5\npush 6\npush 7\npush 8\npush 9\npop\npop\npop\npop\npop\npop\npop\npop\npop\nempty\n", "output": "1\n2\n3\n4\n5\n6\n7\n8\n9\ntrue\n"},
    {"input": "2\npush 2\npush 1\n", "output": "\n"},
    {"input": "2\nempty\nempty\n", "output": "true\ntrue\n"},
  ],
  templates: {
    core: {
      python: `class MyQueue:
    def __init__(self):
        pass

    def push(self, x):
        pass

    def pop(self):
        pass

    def peek(self):
        pass

    def empty(self):
        pass
`,
      javascript: `class MyQueue {
    constructor() {}
    push(x) {}
    pop() {}
    peek() {}
    empty() {}
}
`,
      cpp: `class MyQueue {
public:
    MyQueue() {}
    void push(int x) {}
    int pop() { return 0; }
    int peek() { return 0; }
    bool empty() { return false; }
};
`,
    },
    acm: {"inputFormat": "第一行操作数 q，随后 q 行各为 push x、peek、pop 或 empty，队列初始为空"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
queue = MyQueue()
for _ in range(int(input())):
    op, *args = input().split()
    if op == 'push':
        queue.push(int(args[0]))
    elif op == 'empty':
        print(str(queue.empty()).lower())
    elif op == 'peek':
        print(queue.peek())
    else:
        print(queue.pop())
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const q = new MyQueue();
for (let i = 1; i <= Number(lines[0]); i++) {
    const [op, x] = lines[i].split(' ');
    if (op === 'push') q.push(Number(x));
    else console.log(q[op]());
}
`,
      cpp: `${headers}${cpp}
int main() {
    MyQueue q;
    int n, x;
    string op;
    cin >> n;
    while (n--) {
        cin >> op;
        if (op == "push") { cin >> x; q.push(x); }
        else if (op == "empty") cout << boolalpha << q.empty() << '\\n';
        else if (op == "peek") cout << q.peek() << '\\n';
        else cout << q.pop() << '\\n';
    }
    return 0;
}
`,
    },
  },
  idea: "入队只压入写入栈，读队首时若取出栈为空，才一次性搬运。",
  explanation: "取出栈里的元素都早于写入栈里的元素进入队列。取出栈没有清空之前，栈顶必须保持最早的元素。每个元素只会被搬运一次，所以均摊时间是常数。\n\n先放入 1、2，第一次 peek 把它们倒成 [2,1]，栈顶为 1。此时再放入 3，接下来两次 pop 仍先得到 1 和 2。\n\npeek 只读栈顶，不能删除元素。empty 需要两个栈同时为空，只看其中一个会误判。",
};
