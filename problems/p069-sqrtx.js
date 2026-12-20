// 69. x 的平方根
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def mySqrt(x):
    l, r = 1, x
    while l <= r:
        mid = (l + r) // 2
        if mid <= x // mid:
            l = mid + 1
        else:
            r = mid - 1
    return r
`;

const javascript = `function mySqrt(x) {
    let l = 1, r = x;
    while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        if (mid <= Math.floor(x / mid)) l = mid + 1;
        else r = mid - 1;
    }
    return r;
}
`;

const cpp = `int mySqrt(int x) {
    int l = 1, r = x;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (mid <= x / mid) l = mid + 1;
        else r = mid - 1;
    }
    return r;
}
`;

export default {
  id: 69,
  title: "x 的平方根",
  slug: "sqrtx",
  difficulty: "easy",
  tags: ["数学", "二分查找"],
  hints: ["把开方改写为找最大的可行整数。", "对非负整数 k，平方不超过 x 的判断具有单调性。", "从 1 开始二分，单独把 0 作为保底答案。", "用 k ≤ x 除以 k 的整数商避免乘法溢出。"],
  functionName: "mySqrt",
  compare: "exact",
  description: `给定非负整数 x，求它的平方根向下取整的结果。请自行实现，不使用开方、幂函数或分数次幂。

### 示例

- 输入：\`x = 8\`，输出：\`2\`
- 输入：\`x = 4\`，输出：\`2\`

### 数据范围

0 ≤ x ≤ 2147483647。

### ACM 模式输入输出格式

- 输入：一行一个非负整数。
- 输出：输出一个整数。

ACM 输入示例：
\`\`\`
8
\`\`\`

ACM 输出示例：
\`\`\`
2
\`\`\`
`,
  tests: [
    {"args": [8], "expected": 2},
    {"args": [4], "expected": 2},
    {"args": [0], "expected": 0},
    {"args": [1], "expected": 1},
    {"args": [2], "expected": 1},
    {"args": [3], "expected": 1},
    {"args": [9], "expected": 3},
    {"args": [15], "expected": 3},
    {"args": [16], "expected": 4},
    {"args": [17], "expected": 4},
    {"args": [2147395599], "expected": 46339},
    {"args": [2147395600], "expected": 46340},
    {"args": [2147483647], "expected": 46340},
  ],
  acmTests: [
    {"input": "8\n", "output": "2\n"},
    {"input": "4\n", "output": "2\n"},
    {"input": "0\n", "output": "0\n"},
    {"input": "1\n", "output": "1\n"},
    {"input": "2\n", "output": "1\n"},
    {"input": "3\n", "output": "1\n"},
    {"input": "9\n", "output": "3\n"},
    {"input": "15\n", "output": "3\n"},
    {"input": "16\n", "output": "4\n"},
    {"input": "17\n", "output": "4\n"},
    {"input": "2147395599\n", "output": "46339\n"},
    {"input": "2147395600\n", "output": "46340\n"},
    {"input": "2147483647\n", "output": "46340\n"},
  ],
  templates: {
    core: {
      python: `def mySqrt(x):
    pass
`,
      javascript: `/**
 * @param {number} x
 * @return {number}
 */
function mySqrt(x) {
    // TODO
}
`,
      cpp: `int mySqrt(int x) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "一行一个非负整数"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
x = int(input())
print(mySqrt(x))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const x = Number(lines[0]);
console.log(mySqrt(x));
`,
      cpp: `${headers}${cpp}
int main() {
    int x;
    cin >> x;
    cout << mySqrt(x);
    return 0;
}
`,
    },
  },
  idea: "寻找平方不超过 x 的最大整数，中点从 1 起取。",
  explanation: "所有满足 k² ≤ x 的整数形成连续前缀。保留最右可行值，每次命中继续向右搜索。用整除比较，避免定长整数乘法溢出。\n\nx 为 8 时，4 不可行，2 可行，3 不可行，最后保留的 2 即所求。\n\n不能把平方等于 x 当作唯一终点。使用除法比较时要避免中点为零。",
};
