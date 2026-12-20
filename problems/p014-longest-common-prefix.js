// 14. 最长公共前缀
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def longestCommonPrefix(strs):
    for i, c in enumerate(strs[0]):
        for s in strs:
            if i == len(s) or s[i] != c:
                return strs[0][:i]
    return strs[0]
`;

const javascript = `function longestCommonPrefix(strs) {
    for (let i = 0; i < strs[0].length; i++)
        for (const s of strs)
            if (s[i] !== strs[0][i]) return strs[0].slice(0, i);
    return strs[0];
}
`;

const cpp = `string longestCommonPrefix(vector<string>& strs) {
    for (int i = 0; i < strs[0].size(); i++)
        for (const auto& s : strs)
            if (i == s.size() || s[i] != strs[0][i])
                return strs[0].substr(0, i);
    return strs[0];
}
`;

export default {
  id: 14,
  title: "最长公共前缀",
  slug: "longest-common-prefix",
  difficulty: "easy",
  tags: ["字符串", "数组"],
  hints: ["公共前缀必须从每个字符串的开头开始。", "用第一串作为可选前缀的上界。", "逐列检查其余字符串是否存在这一位且字符相同。", "遇到任何不一致，截取之前所有列即可。"],
  functionName: "longestCommonPrefix",
  compare: "exact",
  cppArgTypes: ["std::vector<std::string>"],
  description: `返回字符串数组中所有字符串共有的最长前缀。若第一个字符就不能统一，或存在空串，则返回空字符串。

### 示例

- 输入：\`strs = ["flower", "flow", "flight"]\`，输出：\`"fl"\`
- 输入：\`strs = ["dog", "racecar", "car"]\`，输出：\`""\`

### 数据范围

1 到 200 个字符串，每串长度为 0 到 200，只包含小写英文字母。

### ACM 模式输入输出格式

- 输入：第一行字符串个数 n，随后 n 行每行一个字符串，空行表示空串。
- 输出：输出结果字符串，空串输出空行。

ACM 输入示例：
\`\`\`
3
flower
flow
flight
\`\`\`

ACM 输出示例：
\`\`\`
fl
\`\`\`
`,
  tests: [
    {"args": [["flower", "flow", "flight"]], "expected": "fl"},
    {"args": [["dog", "racecar", "car"]], "expected": ""},
    {"args": [["a"]], "expected": "a"},
    {"args": [[""]], "expected": ""},
    {"args": [["a", ""]], "expected": ""},
    {"args": [["ab", "ab", "ab"]], "expected": "ab"},
    {"args": [["ab", "abc", "abcd"]], "expected": "ab"},
    {"args": [["abcd", "abc", "ab"]], "expected": "ab"},
    {"args": [["apple", "apply", "apt"]], "expected": "ap"},
  ],
  acmTests: [
    {"input": "3\nflower\nflow\nflight\n", "output": "fl\n"},
    {"input": "3\ndog\nracecar\ncar\n", "output": "\n"},
    {"input": "1\na\n", "output": "a\n"},
    {"input": "1\n\n", "output": "\n"},
    {"input": "2\na\n\n", "output": "\n"},
    {"input": "3\nab\nab\nab\n", "output": "ab\n"},
    {"input": "3\nab\nabc\nabcd\n", "output": "ab\n"},
    {"input": "3\nabcd\nabc\nab\n", "output": "ab\n"},
    {"input": "3\napple\napply\napt\n", "output": "ap\n"},
  ],
  templates: {
    core: {
      python: `def longestCommonPrefix(strs):
    pass
`,
      javascript: `/**
 * @param {string[]} strs
 * @return {string}
 */
function longestCommonPrefix(strs) {
    // TODO
}
`,
      cpp: `string longestCommonPrefix(vector<string>& strs) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "第一行字符串个数 n，随后 n 行每行一个字符串，空行表示空串"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
strs = [input() for _ in range(int(input()))]
print(longestCommonPrefix(strs))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const strs = lines.slice(1, Number(lines[0]) + 1);
console.log(longestCommonPrefix(strs));
`,
      cpp: `${headers}${cpp}
int main() {
    int n;
    cin >> n;
    cin.ignore();
    vector<string> strs(n);
    for (auto &s : strs) getline(cin, s);
    cout << longestCommonPrefix(strs);
    return 0;
}
`,
    },
  },
  idea: "逐列验证，首次出现不同或越过串尾就停止。S 为总字符数，不计返回值。",
  explanation: "如果某串在此结束，或字符和第一串不同，任何更长前缀都会包含这个冲突。之前逐列验证过的部分就是最长解。\n\nflower、flow、flight 在 f 和 l 两列都相同，在第三列分别为 o、o、i，故返回 fl。\n\n先检查字符串是否已结束再读下标。输入只有一个字符串时，应原样返回它。",
};
