// 43. 字符串相乘
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def multiply(num1, num2):
    a = [0] * (len(num1) + len(num2))
    for i, x in enumerate(num1):
        for j, y in enumerate(num2):
            a[i + j + 1] += int(x) * int(y)
    for i in range(len(a) - 1, 0, -1):
        carry, a[i] = divmod(a[i], 10)
        a[i - 1] += carry
    return ''.join(map(str, a)).lstrip('0') or '0'
`;

const javascript = `function multiply(num1, num2) {
    const a = Array(num1.length + num2.length).fill(0);
    for (let i = 0; i < num1.length; i++)
        for (let j = 0; j < num2.length; j++)
            a[i + j + 1] += Number(num1[i]) * Number(num2[j]);
    for (let i = a.length - 1; i > 0; i--) {
        a[i - 1] += Math.floor(a[i] / 10);
        a[i] %= 10;
    }
    return a.join('').replace(/^0+/, '') || '0';
}
`;

const cpp = `string multiply(string num1, string num2) {
    vector<int> a(num1.size() + num2.size());
    for (int i = 0; i < num1.size(); i++)
        for (int j = 0; j < num2.size(); j++)
            a[i + j + 1] += (num1[i] - '0') * (num2[j] - '0');
    for (int i = a.size() - 1; i > 0; --i) {
        a[i - 1] += a[i] / 10;
        a[i] %= 10;
    }
    string ans;
    for (int x : a) if (x || !ans.empty()) ans += '0' + x;
    return ans.empty() ? "0" : ans;
}
`;

export default {
  id: 43,
  title: "字符串相乘",
  slug: "multiply-strings",
  difficulty: "medium",
  tags: ["字符串", "数学", "模拟"],
  hints: ["先写一遍两位数乘两位数的竖式。", "长度分别为 m、n 时，乘积最多占 m + n 位。", "从左数下标 i、j 的乘积，累加到 i + j + 1。", "从右往左统一处理进位，再去除多余的前导零。"],
  functionName: "multiply",
  compare: "exact",
  description: `给定两个表示非负整数的十进制字符串，返回乘积的十进制字符串。不能使用大整数库或直接把一整串转为整数。

### 示例

- 输入：\`num1 = "11", num2 = "123"\`，输出：\`"1353"\`
- 输入：\`num1 = "999", num2 = "1"\`，输出：\`"999"\`

### 数据范围

每串长度为 1 到 200。除单独的 0 外没有前导零。

### ACM 模式输入输出格式

- 输入：两行，每行一个字符串。
- 输出：输出结果字符串，空串输出空行。

ACM 输入示例：
\`\`\`
11
123
\`\`\`

ACM 输出示例：
\`\`\`
1353
\`\`\`
`,
  tests: [
    {"args": ["11", "123"], "expected": "1353"},
    {"args": ["999", "1"], "expected": "999"},
    {"args": ["0", "0"], "expected": "0"},
    {"args": ["0", "17"], "expected": "0"},
    {"args": ["1", "9"], "expected": "9"},
    {"args": ["9", "9"], "expected": "81"},
    {"args": ["123", "456"], "expected": "56088"},
    {"args": ["1000", "1000"], "expected": "1000000"},
    {"args": ["109", "908"], "expected": "98972"},
    {"args": ["99999999999999999999999999999999", "8888888888888888888888888888"], "expected": "888888888888888888888888888799991111111111111111111111111112"},
    {"args": ["300000000000000000000", "9999999999"], "expected": "2999999999700000000000000000000"},
    {"args": ["99", "99"], "expected": "9801"},
    {"args": ["101", "101"], "expected": "10201"},
  ],
  acmTests: [
    {"input": "11\n123\n", "output": "1353\n"},
    {"input": "999\n1\n", "output": "999\n"},
    {"input": "0\n0\n", "output": "0\n"},
    {"input": "0\n17\n", "output": "0\n"},
    {"input": "1\n9\n", "output": "9\n"},
    {"input": "9\n9\n", "output": "81\n"},
    {"input": "123\n456\n", "output": "56088\n"},
    {"input": "1000\n1000\n", "output": "1000000\n"},
    {"input": "109\n908\n", "output": "98972\n"},
    {"input": "99999999999999999999999999999999\n8888888888888888888888888888\n", "output": "888888888888888888888888888799991111111111111111111111111112\n"},
    {"input": "300000000000000000000\n9999999999\n", "output": "2999999999700000000000000000000\n"},
    {"input": "99\n99\n", "output": "9801\n"},
    {"input": "101\n101\n", "output": "10201\n"},
  ],
  templates: {
    core: {
      python: `def multiply(num1, num2):
    pass
`,
      javascript: `/**
 * @param {string} num1
 * @param {string} num2
 * @return {string}
 */
function multiply(num1, num2) {
    // TODO
}
`,
      cpp: `string multiply(string num1, string num2) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "两行，每行一个字符串"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
num1 = input()
num2 = input()
print(multiply(num1, num2))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const num1 = lines[0];
const num2 = lines[1];
console.log(multiply(num1, num2));
`,
      cpp: `${headers}${cpp}
int main() {
    string num1;
    getline(cin, num1);
    string num2;
    getline(cin, num2);
    cout << multiply(num1, num2);
    return 0;
}
`,
    },
  },
  idea: "为每一位分配槽位，累加所有数位乘积后统一进位。",
  explanation: "两位的十进制指数相加是 m+n−2−i−j。从长度为 m+n 的数组右端倒推，对应下标 i+j+1。先积累同列贡献再进位。\n\n12 乘 34，累积结果为 [0,3,10,8]。十位的 10 向百位进 1，得到 [0,4,0,8]，答案为 408。\n\n零乘任何数都为零。删除前导零要保留最后一个零，避免得到空串。",
};
