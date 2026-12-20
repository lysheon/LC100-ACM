// 415. 字符串相加
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def addStrings(num1, num2):
    i, j = len(num1) - 1, len(num2) - 1
    out, carry = [], 0
    while i >= 0 or j >= 0 or carry:
        if i >= 0:
            carry += int(num1[i])
        if j >= 0:
            carry += int(num2[j])
        carry, digit = divmod(carry, 10)
        out.append(str(digit))
        i -= 1
        j -= 1
    return ''.join(reversed(out))
`;

const javascript = `function addStrings(num1, num2) {
    let i = num1.length - 1, j = num2.length - 1, carry = 0;
    const out = [];
    while (i >= 0 || j >= 0 || carry) {
        if (i >= 0) carry += Number(num1[i--]);
        if (j >= 0) carry += Number(num2[j--]);
        out.push(carry % 10);
        carry = Math.floor(carry / 10);
    }
    return out.reverse().join('');
}
`;

const cpp = `string addStrings(string num1, string num2) {
    int i = int(num1.size()) - 1, j = int(num2.size()) - 1, carry = 0;
    string ans;
    while (i >= 0 || j >= 0 || carry) {
        if (i >= 0) carry += num1[i--] - '0';
        if (j >= 0) carry += num2[j--] - '0';
        ans += '0' + carry % 10;
        carry /= 10;
    }
    reverse(ans.begin(), ans.end());
    return ans;
}
`;

export default {
  id: 415,
  title: "字符串相加",
  slug: "add-strings",
  difficulty: "easy",
  tags: ["字符串", "模拟", "数学"],
  hints: ["从两个数字的个位开始相加。", "较短的数字没有对应位时按零处理。", "对本位总和取余得到当前数字，整除得到进位。", "两个指针都越界后，仍然可能剩一个进位。"],
  functionName: "addStrings",
  compare: "exact",
  description: `两个非负整数以十进制字符串给出。返回它们的和，仍用十进制字符串表示。只允许逐位处理，不能直接将整串转成数值或使用大整数库。

### 示例

- 输入：\`num1 = "11", num2 = "123"\`，输出：\`"134"\`
- 输入：\`num1 = "999", num2 = "1"\`，输出：\`"1000"\`

### 数据范围

每串长度为 1 到 10000。数字本身为 0 时才以 0 开头。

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
134
\`\`\`
`,
  tests: [
    {"args": ["11", "123"], "expected": "134"},
    {"args": ["999", "1"], "expected": "1000"},
    {"args": ["0", "0"], "expected": "0"},
    {"args": ["0", "17"], "expected": "17"},
    {"args": ["1", "9"], "expected": "10"},
    {"args": ["9", "9"], "expected": "18"},
    {"args": ["123", "456"], "expected": "579"},
    {"args": ["1000", "1000"], "expected": "2000"},
    {"args": ["109", "908"], "expected": "1017"},
    {"args": ["99999999999999999999999999999999", "8888888888888888888888888888"], "expected": "100008888888888888888888888888887"},
    {"args": ["300000000000000000000", "9999999999"], "expected": "300000000009999999999"},
  ],
  acmTests: [
    {"input": "11\n123\n", "output": "134\n"},
    {"input": "999\n1\n", "output": "1000\n"},
    {"input": "0\n0\n", "output": "0\n"},
    {"input": "0\n17\n", "output": "17\n"},
    {"input": "1\n9\n", "output": "10\n"},
    {"input": "9\n9\n", "output": "18\n"},
    {"input": "123\n456\n", "output": "579\n"},
    {"input": "1000\n1000\n", "output": "2000\n"},
    {"input": "109\n908\n", "output": "1017\n"},
    {"input": "99999999999999999999999999999999\n8888888888888888888888888888\n", "output": "100008888888888888888888888888887\n"},
    {"input": "300000000000000000000\n9999999999\n", "output": "300000000009999999999\n"},
  ],
  templates: {
    core: {
      python: `def addStrings(num1, num2):
    pass
`,
      javascript: `/**
 * @param {string} num1
 * @param {string} num2
 * @return {string}
 */
function addStrings(num1, num2) {
    // TODO
}
`,
      cpp: `string addStrings(string num1, string num2) {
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
print(addStrings(num1, num2))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const num1 = lines[0];
const num2 = lines[1];
console.log(addStrings(num1, num2));
`,
      cpp: `${headers}${cpp}
int main() {
    string num1;
    getline(cin, num1);
    string num2;
    getline(cin, num2);
    cout << addStrings(num1, num2);
    return 0;
}
`,
    },
  },
  idea: "从个位往前相加，单独维护进位，最后逆序输出。",
  explanation: "当前一列只依赖两个数在这一位的值和上一列的进位。总和最多为 19，进位只有 0 或 1。逆序收集结果，最后统一翻转。\n\n999 加 1，前三列的总和依次为 10、10、10，写下三个 0。还剩进位 1，倒过来就是 1000。\n\n两个下标都走完不代表结束，循环条件要覆盖进位。反复在字符串头拼接会产生大量复制。",
};
