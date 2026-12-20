// 93. 复原 IP 地址
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def restoreIpAddresses(s):
    out, path = [], []
    def dfs(i):
        k = 4 - len(path)
        if not k <= len(s) - i <= 3 * k:
            return
        if not k:
            out.append('.'.join(path))
            return
        for j in range(i + 1, min(len(s), i + 3) + 1):
            part = s[i:j]
            if (len(part) > 1 and part[0] == '0') or int(part) > 255:
                break
            path.append(part)
            dfs(j)
            path.pop()
    dfs(0)
    return out
`;

const javascript = `function restoreIpAddresses(s) {
    const ans = [], path = [];
    function dfs(i) {
        const k = 4 - path.length;
        if (s.length - i < k || s.length - i > 3 * k) return;
        if (!k) {
            ans.push(path.join('.'));
            return;
        }
        for (let j = i + 1; j <= Math.min(i + 3, s.length); j++) {
            const part = s.slice(i, j);
            if ((part.length > 1 && part[0] === '0') || Number(part) > 255) break;
            path.push(part);
            dfs(j);
            path.pop();
        }
    }
    dfs(0);
    return ans;
}
`;

const cpp = `vector<string> restoreIpAddresses(string s) {
    vector<string> ans, path;
    function<void(int)> dfs = [&](int i) {
        int k = 4 - path.size(), left = int(s.size()) - i;
        if (left < k || left > 3 * k) return;
        if (!k) {
            ans.push_back(path[0]+"."+path[1]+"."+path[2]+"."+path[3]);
            return;
        }
        for (int n = 1; n <= 3 && i + n <= s.size(); ++n) {
            string part = s.substr(i, n);
            if ((n > 1 && s[i] == '0') || stoi(part) > 255) break;
            path.push_back(part);
            dfs(i + n);
            path.pop_back();
        }
    };
    dfs(0);
    return ans;
}
`;

export default {
  id: 93,
  title: "复原 IP 地址",
  slug: "restore-ip-addresses",
  difficulty: "medium",
  tags: ["字符串", "回溯"],
  hints: ["每个点的候选位置最多只有三个。", "维护已切出的段数和下一个起点。", "剩余字符数必须介于剩余段数和它的三倍之间。", "当前段以零开始时只能切一位，任何段超过 255 都要停止。"],
  functionName: "restoreIpAddresses",
  compare: "sortedArray",
  description: `只在数字串 s 中插入三个点，列出所有可能的 IPv4 地址。四段各由 1 到 3 位数字组成，数值在 0 到 255 之间。除单独的 0 外不允许前导零。核心模式下返回顺序任意。

### 示例

- 输入：\`s = "25525511135"\`，输出：\`["255.255.11.135", "255.255.111.35"]\`
- 输入：\`s = "0000"\`，输出：\`["0.0.0.0"]\`

### 数据范围

1 ≤ s 的长度 ≤ 20，所有字符均为十进制数字。

### ACM 模式输入输出格式

- 输入：一行字符串，保留空格。
- 输出：将所有合法地址按字典序排列，在一行内用空格隔开。没有答案时输出空行。

ACM 输入示例：
\`\`\`
25525511135
\`\`\`

ACM 输出示例：
\`\`\`
255.255.11.135 255.255.111.35
\`\`\`
`,
  tests: [
    {"args": ["25525511135"], "expected": ["255.255.11.135", "255.255.111.35"]},
    {"args": ["0000"], "expected": ["0.0.0.0"]},
    {"args": ["101023"], "expected": ["1.0.10.23", "1.0.102.3", "10.1.0.23", "10.10.2.3", "101.0.2.3"]},
    {"args": ["010010"], "expected": ["0.10.0.10", "0.100.1.0"]},
    {"args": ["1111"], "expected": ["1.1.1.1"]},
    {"args": ["123"], "expected": []},
    {"args": ["12345"], "expected": ["1.2.3.45", "1.2.34.5", "1.23.4.5", "12.3.4.5"]},
    {"args": ["255255255255"], "expected": ["255.255.255.255"]},
    {"args": ["256256256256"], "expected": []},
    {"args": ["1111111111111"], "expected": []},
    {"args": ["1001"], "expected": ["1.0.0.1"]},
    {"args": ["00000"], "expected": []},
  ],
  acmTests: [
    {"input": "25525511135\n", "output": "255.255.11.135 255.255.111.35\n"},
    {"input": "0000\n", "output": "0.0.0.0\n"},
    {"input": "101023\n", "output": "1.0.10.23 1.0.102.3 10.1.0.23 10.10.2.3 101.0.2.3\n"},
    {"input": "010010\n", "output": "0.10.0.10 0.100.1.0\n"},
    {"input": "1111\n", "output": "1.1.1.1\n"},
    {"input": "123\n", "output": "\n"},
    {"input": "12345\n", "output": "1.2.3.45 1.2.34.5 1.23.4.5 12.3.4.5\n"},
    {"input": "255255255255\n", "output": "255.255.255.255\n"},
    {"input": "256256256256\n", "output": "\n"},
    {"input": "1111111111111\n", "output": "\n"},
    {"input": "1001\n", "output": "1.0.0.1\n"},
    {"input": "00000\n", "output": "\n"},
  ],
  templates: {
    core: {
      python: `def restoreIpAddresses(s):
    pass
`,
      javascript: `/**
 * @param {string} s
 * @return {string[]}
 */
function restoreIpAddresses(s) {
    // TODO
}
`,
      cpp: `vector<string> restoreIpAddresses(string s) {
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
print(*sorted(restoreIpAddresses(s)))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const s = lines[0];
console.log(restoreIpAddresses(s).sort().join(' '));
`,
      cpp: `${headers}${cpp}
int main() {
    string s;
    getline(cin, s);
    auto ans = restoreIpAddresses(s);
    sort(ans.begin(), ans.end());
    for (int i = 0; i < ans.size(); ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    return 0;
}
`,
    },
  },
  idea: "每次确定一段，利用剩余长度上下界提前排除无解分支，辅助空间不含结果。",
  explanation: "还剩 k 段就至少需要 k 个、最多需要 3k 个数字。每次只试 1 到 3 位，遇到前导零或超出 255 就停止扩展当前段。\n\n010010 的第一段只能是 0。第二段选 10 可得 0.10.0.10，选 100 则得 0.100.1.0。\n\n四段用完时还要确认整串刚好用完。核心模式答案无序，ACM 要按字典序输出。",
};
