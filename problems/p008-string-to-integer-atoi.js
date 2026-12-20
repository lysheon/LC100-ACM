// 8. 字符串转换整数 (atoi)
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def myAtoi(s):
    i = 0
    while i < len(s) and s[i] == ' ':
        i += 1
    sign = 1
    if i < len(s) and s[i] in '+-':
        sign = -1 if s[i] == '-' else 1
        i += 1
    limit = 2147483648 if sign < 0 else 2147483647
    value = 0
    while i < len(s) and '0' <= s[i] <= '9':
        d = int(s[i])
        if value > (limit - d) // 10:
            return sign * limit
        value = value * 10 + d
        i += 1
    return sign * value
`;

const javascript = `function myAtoi(s) {
    let i = 0, sign = 1, v = 0;
    while (s[i] === ' ') i++;
    if (s[i] === '+' || s[i] === '-') sign = s[i++] === '-' ? -1 : 1;
    const limit = sign < 0 ? 2147483648 : 2147483647;
    while (s[i] >= '0' && s[i] <= '9') {
        v = v * 10 + Number(s[i++]);
        if (v >= limit) return sign * limit;
    }
    return sign * v || 0;
}
`;

const cpp = `int myAtoi(string s) {
    int i = 0, sign = 1;
    while (i < s.size() && s[i] == ' ') ++i;
    if (i < s.size() && (s[i] == '+' || s[i] == '-'))
        sign = s[i++] == '-' ? -1 : 1;
    long long limit = sign < 0 ? 2147483648LL : 2147483647LL, v = 0;
    while (i < s.size() && s[i] >= '0' && s[i] <= '9') {
        v = v * 10 + (s[i++] - '0');
        if (v >= limit) return int(sign * limit);
    }
    return int(sign * v);
}
`;

export default {
  id: 8,
  title: "字符串转换整数 (atoi)",
  slug: "string-to-integer-atoi",
  difficulty: "medium",
  tags: ["字符串", "模拟"],
  hints: ["空格、符号、数字依次处理，各阶段只进入一次。", "只接受紧挨着符号或前导空格的连续数字。", "先按正数累计绝对值，按符号选取上限。", "乘十前比较当前值与上限减去新数字后除以十的商。"],
  functionName: "myAtoi",
  compare: "exact",
  description: `从字符串开头跳过普通空格，再接受至多一个正号或负号，接着依次读取连续数字，遇到其他字符立即停止。没有读到数字则返回 0。结果限制在 [−2147483648, 2147483647]，越界取最近的端点。

### 示例

- 输入：\`s = "   -042"\`，输出：\`-42\`
- 输入：\`s = "1337c0d3"\`，输出：\`1337\`

### 数据范围

0 ≤ 字符串长度 ≤ 200。可能包含英文字母、数字、空格、正负号和小数点。

### ACM 模式输入输出格式

- 输入：一行字符串，保留空格。
- 输出：输出一个整数。

ACM 输入示例：
\`\`\`
   -042
\`\`\`

ACM 输出示例：
\`\`\`
-42
\`\`\`
`,
  tests: [
    {"args": ["   -042"], "expected": -42},
    {"args": ["1337c0d3"], "expected": 1337},
    {"args": ["42"], "expected": 42},
    {"args": ["words and 987"], "expected": 0},
    {"args": ["+-12"], "expected": 0},
    {"args": ["-91283472332"], "expected": -2147483648},
    {"args": ["2147483647"], "expected": 2147483647},
    {"args": ["2147483648"], "expected": 2147483647},
    {"args": ["-2147483648"], "expected": -2147483648},
    {"args": ["3.14159"], "expected": 3},
    {"args": [""], "expected": 0},
    {"args": ["   "], "expected": 0},
    {"args": [" + 12"], "expected": 0},
    {"args": ["+0012-45"], "expected": 12},
    {"args": ["0-1"], "expected": 0},
    {"args": ["9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999"], "expected": 2147483647},
  ],
  acmTests: [
    {"input": "   -042\n", "output": "-42\n"},
    {"input": "1337c0d3\n", "output": "1337\n"},
    {"input": "42\n", "output": "42\n"},
    {"input": "words and 987\n", "output": "0\n"},
    {"input": "+-12\n", "output": "0\n"},
    {"input": "-91283472332\n", "output": "-2147483648\n"},
    {"input": "2147483647\n", "output": "2147483647\n"},
    {"input": "2147483648\n", "output": "2147483647\n"},
    {"input": "-2147483648\n", "output": "-2147483648\n"},
    {"input": "3.14159\n", "output": "3\n"},
    {"input": "\n", "output": "0\n"},
    {"input": "   \n", "output": "0\n"},
    {"input": " + 12\n", "output": "0\n"},
    {"input": "+0012-45\n", "output": "12\n"},
    {"input": "0-1\n", "output": "0\n"},
    {"input": "9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999\n", "output": "2147483647\n"},
  ],
  templates: {
    core: {
      python: `def myAtoi(s):
    pass
`,
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
function myAtoi(s) {
    // TODO
}
`,
      cpp: `int myAtoi(string s) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "一行字符串，保留空格"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
s = input()
print(myAtoi(s))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const s = lines[0];
console.log(myAtoi(s));
`,
      cpp: `${headers}${cpp}
int main() {
    string s;
    getline(cin, s);
    cout << myAtoi(s);
    return 0;
}
`,
    },
  },
  idea: "依次跳过空格、记录符号、读入数字，每次乘十前检查边界。",
  explanation: "当前非负值为 v，下一位是 d。要保证 10v+d 不超过 limit，必须有 v ≤ (limit−d) 整除 10。正数和负数使用不同的绝对值上限。\n\n读到 214748364 后又读 8。正数已超出上界，要返回 2147483647。带负号时恰可取 −2147483648。\n\n只能跳过开头的空格。遇到第二个符号或小数点就停止，不能再从后面寻找数字。",
};
