// 85. 最大矩形
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def maximalRectangle(matrix):
    n = len(matrix[0])
    height = [0] * (n + 1)
    ans = 0
    for row in matrix:
        for i, c in enumerate(row):
            height[i] = height[i] + 1 if c == '1' else 0
        stack = [-1]
        for i, h in enumerate(height):
            while len(stack) > 1 and height[stack[-1]] >= h:
                top = stack.pop()
                ans = max(ans, height[top] * (i - stack[-1] - 1))
            stack.append(i)
    return ans
`;

const javascript = `function maximalRectangle(matrix) {
    const h = Array(matrix[0].length + 1).fill(0);
    let ans = 0;
    for (const row of matrix) {
        row.forEach((c, i) => { h[i] = c === '1' ? h[i] + 1 : 0; });
        const stack = [-1];
        for (let i = 0; i < h.length; i++) {
            while (stack.length > 1 && h[stack.at(-1)] >= h[i]) {
                const top = stack.pop();
                ans = Math.max(ans, h[top] * (i - stack.at(-1) - 1));
            }
            stack.push(i);
        }
    }
    return ans;
}
`;

const cpp = `int maximalRectangle(vector<vector<char>>& matrix) {
    int n = matrix[0].size(), ans = 0;
    vector<int> h(n + 1);
    for (const auto& row : matrix) {
        for (int i = 0; i < n; ++i)
            h[i] = row[i] == '1' ? h[i] + 1 : 0;
        vector<int> st{-1};
        for (int i = 0; i <= n; ++i) {
            while (st.size() > 1 && h[st.back()] >= h[i]) {
                int top = st.back();
                st.pop_back();
                ans = max(ans, h[top] * (i - st.back() - 1));
            }
            st.push_back(i);
        }
    }
    return ans;
}
`;

export default {
  id: 85,
  title: "最大矩形",
  slug: "maximal-rectangle",
  difficulty: "hard",
  tags: ["数组", "矩阵", "单调栈", "动态规划"],
  hints: ["固定矩形的底边所在行。", "统计每列从当前行向上连续的 1 的个数。", "这些高度构成一个柱状图，求最大矩形即可。", "单调栈保存下标，在末尾补一个零高度结算剩余柱子。"],
  functionName: "maximalRectangle",
  compare: "exact",
  cppArgTypes: ["std::vector<std::vector<char>>"],
  description: `一个矩形字符矩阵只含字符 0 和 1。求其中全部由字符 1 构成的最大矩形面积。矩形边平行于行和列，行列均需连续。

### 示例

- 输入：\`matrix = [["1", "0", "1", "0", "0"], ["1", "0", "1", "1", "1"], ["1", "1", "1", "1", "1"], ["1", "0", "0", "1", "0"]]\`，输出：\`6\`
- 输入：\`matrix = [["0"]]\`，输出：\`0\`

### 数据范围

行数和列数均为 1 到 200。核心模式下矩阵元素是单字符。

### ACM 模式输入输出格式

- 输入：第一行行数和列数，后续每行是连续的 01 字符串。
- 输出：输出一个整数。

ACM 输入示例：
\`\`\`
4 5
10100
10111
11111
10010
\`\`\`

ACM 输出示例：
\`\`\`
6
\`\`\`
`,
  tests: [
    {"args": [[["1", "0", "1", "0", "0"], ["1", "0", "1", "1", "1"], ["1", "1", "1", "1", "1"], ["1", "0", "0", "1", "0"]]], "expected": 6},
    {"args": [[["0"]]], "expected": 0},
    {"args": [[["1"]]], "expected": 1},
    {"args": [[["1", "1", "1", "1", "1"]]], "expected": 5},
    {"args": [[["1"], ["1"], ["0"], ["1"]]], "expected": 2},
    {"args": [[["1", "1", "1"], ["1", "1", "1"]]], "expected": 6},
    {"args": [[["1", "0", "1"], ["0", "1", "0"]]], "expected": 1},
    {"args": [[["1", "1", "0", "1", "1"], ["1", "1", "1", "1", "1"], ["1", "1", "1", "1", "1"]]], "expected": 10},
    {"args": [[["1", "1", "1"], ["1", "0", "1"], ["1", "1", "1"]]], "expected": 3},
    {"args": [[["0", "0", "1", "0"], ["0", "1", "1", "0"], ["1", "1", "1", "0"], ["1", "1", "1", "1"]]], "expected": 6},
  ],
  acmTests: [
    {"input": "4 5\n10100\n10111\n11111\n10010\n", "output": "6\n"},
    {"input": "1 1\n0\n", "output": "0\n"},
    {"input": "1 1\n1\n", "output": "1\n"},
    {"input": "1 5\n11111\n", "output": "5\n"},
    {"input": "4 1\n1\n1\n0\n1\n", "output": "2\n"},
    {"input": "2 3\n111\n111\n", "output": "6\n"},
    {"input": "2 3\n101\n010\n", "output": "1\n"},
    {"input": "3 5\n11011\n11111\n11111\n", "output": "10\n"},
    {"input": "3 3\n111\n101\n111\n", "output": "3\n"},
    {"input": "4 4\n0010\n0110\n1110\n1111\n", "output": "6\n"},
  ],
  templates: {
    core: {
      python: `def maximalRectangle(matrix):
    pass
`,
      javascript: `/**
 * @param {character[][]} matrix
 * @return {number}
 */
function maximalRectangle(matrix) {
    // TODO
}
`,
      cpp: `int maximalRectangle(vector<vector<char>>& matrix) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "第一行行数和列数，后续每行是连续的 01 字符串"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
m, n = map(int, input().split())
matrix = [list(input()) for _ in range(m)]
print(maximalRectangle(matrix))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const [m, n] = lines[0].split(' ').map(Number);
const matrix = lines.slice(1, m + 1).map(row => row.split(''));
console.log(maximalRectangle(matrix));
`,
      cpp: `${headers}${cpp}
int main() {
    int m, n;
    cin >> m >> n;
    vector<vector<char>> matrix(m, vector<char>(n));
    for (auto &row : matrix) for (auto &x : row) cin >> x;
    cout << maximalRectangle(matrix);
    return 0;
}
`,
    },
  },
  idea: "维护连续高度，再用递增栈求每一行作为底边时的最大面积。",
  explanation: "固定底边后，每列能提供的高度就是向上连续的 1 的数量。弹出较高柱子时，当前下标给出了右边界，新栈顶给出了左边界。每根柱子至多入栈和出栈各一次。\n\n示例第三行处理后高度为 [3,1,3,2,2]。最后三列的最小高度为 2，宽度为 3，可以围出面积 6。\n\n遇到 0 时高度必须清零。弹出后才读左边界，宽度等于当前下标减新栈顶再减一。",
};
