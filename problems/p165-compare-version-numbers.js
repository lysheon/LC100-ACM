// 165. 比较版本号
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def compareVersion(version1, version2):
    def read(s, i):
        x = 0
        while i < len(s) and s[i] != '.':
            x = x * 10 + int(s[i])
            i += 1
        return x, i + 1
    i = j = 0
    while i < len(version1) or j < len(version2):
        x, i = read(version1, i)
        y, j = read(version2, j)
        if x != y:
            return 1 if x > y else -1
    return 0
`;

const javascript = `function compareVersion(version1, version2) {
    const a = version1.split('.'), b = version2.split('.');
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const x = Number(a[i] || 0), y = Number(b[i] || 0);
        if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
}
`;

const cpp = `int compareVersion(string version1, string version2) {
    int i = 0, j = 0;
    while (i < version1.size() || j < version2.size()) {
        int a = 0, b = 0;
        while (i < version1.size() && version1[i] != '.')
            a = 10 * a + (version1[i++] - '0');
        while (j < version2.size() && version2[j] != '.')
            b = 10 * b + (version2[j++] - '0');
        if (a != b) return a > b ? 1 : -1;
        ++i; ++j;
    }
    return 0;
}
`;

export default {
  id: 165,
  title: "比较版本号",
  slug: "compare-version-numbers",
  difficulty: "medium",
  tags: ["字符串", "双指针"],
  hints: ["不要比较整个字符串的字典序。", "先找下一处分隔点，得到当前的修订号。", "缺失的一段等价于数值零。", "遇到第一对不同的数就能确定结果。"],
  functionName: "compareVersion",
  compare: "exact",
  description: `版本号由若干个十进制修订号组成，以点分隔。按从左到右的顺序比较每段的数值，忽略前导零，缺少的段视为 0。第一个版本更小、相等或更大时依次返回 −1、0 或 1。

### 示例

- 输入：\`version1 = "1.2", version2 = "1.10"\`，输出：\`-1\`
- 输入：\`version1 = "1.01", version2 = "1.001"\`，输出：\`0\`

### 数据范围

每个版本号长度在 1 到 500 之间，格式合法。每个修订号可用 32 位有符号整数表示。

### ACM 模式输入输出格式

- 输入：两行，每行一个字符串。
- 输出：输出一个整数。

ACM 输入示例：
\`\`\`
1.2
1.10
\`\`\`

ACM 输出示例：
\`\`\`
-1
\`\`\`
`,
  tests: [
    {"args": ["1.2", "1.10"], "expected": -1},
    {"args": ["1.01", "1.001"], "expected": 0},
    {"args": ["1.0.0", "1"], "expected": 0},
    {"args": ["2", "1.99"], "expected": 1},
    {"args": ["0", "0.0.1"], "expected": -1},
    {"args": ["1.11.0", "1.2.9"], "expected": 1},
    {"args": ["0.00.1", "0.0.1"], "expected": 0},
    {"args": ["1", "1"], "expected": 0},
    {"args": ["1.0.1", "1"], "expected": 1},
    {"args": ["1.2147483647", "1.21"], "expected": 1},
  ],
  acmTests: [
    {"input": "1.2\n1.10\n", "output": "-1\n"},
    {"input": "1.01\n1.001\n", "output": "0\n"},
    {"input": "1.0.0\n1\n", "output": "0\n"},
    {"input": "2\n1.99\n", "output": "1\n"},
    {"input": "0\n0.0.1\n", "output": "-1\n"},
    {"input": "1.11.0\n1.2.9\n", "output": "1\n"},
    {"input": "0.00.1\n0.0.1\n", "output": "0\n"},
    {"input": "1\n1\n", "output": "0\n"},
    {"input": "1.0.1\n1\n", "output": "1\n"},
    {"input": "1.2147483647\n1.21\n", "output": "1\n"},
  ],
  templates: {
    core: {
      python: `def compareVersion(version1, version2):
    pass
`,
      javascript: `/**
 * @param {string} version1
 * @param {string} version2
 * @return {number}
 */
function compareVersion(version1, version2) {
    // TODO
}
`,
      cpp: `int compareVersion(string version1, string version2) {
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
version1 = input()
version2 = input()
print(compareVersion(version1, version2))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const version1 = lines[0];
const version2 = lines[1];
console.log(compareVersion(version1, version2));
`,
      cpp: `${headers}${cpp}
int main() {
    string version1;
    getline(cin, version1);
    string version2;
    getline(cin, version2);
    cout << compareVersion(version1, version2);
    return 0;
}
`,
    },
  },
  idea: "两个指针各读一段，缺段取零，每次比较后跳过分隔点。",
  explanation: "每一段都是一个十进制数。按段读成整数就消除了前导零，第一处差异决定大小。循环要持续到两串都结束。\n\n比较 1.00.2 和 1 时，第一段同为 1，第二段两边均为 0，第三段是 2 与补上的 0，所以返回 1。\n\n跳过小数点时别把它当小数处理。只比较到较短串的末尾会漏掉较长串中的非零尾段。",
};
