// 611. 有效三角形的个数
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def triangleNumber(nums):
    nums.sort()
    ans = 0
    for k in range(2, len(nums)):
        i, j = 0, k - 1
        while i < j:
            if nums[i] + nums[j] > nums[k]:
                ans += j - i
                j -= 1
            else:
                i += 1
    return ans
`;

const javascript = `function triangleNumber(nums) {
    nums.sort((a, b) => a - b);
    let ans = 0;
    for (let k = 2; k < nums.length; k++) {
        let i = 0, j = k - 1;
        while (i < j) {
            if (nums[i] + nums[j] > nums[k]) {
                ans += j - i;
                j--;
            } else i++;
        }
    }
    return ans;
}
`;

const cpp = `int triangleNumber(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    int ans = 0;
    for (int k = 2; k < nums.size(); k++) {
        int i = 0, j = k - 1;
        while (i < j) {
            if (nums[i] + nums[j] > nums[k]) {
                ans += j - i;
                --j;
            } else ++i;
        }
    }
    return ans;
}
`;

export default {
  id: 611,
  title: "有效三角形的个数",
  slug: "valid-triangle-number",
  difficulty: "medium",
  tags: ["数组", "双指针", "排序", "贪心"],
  hints: ["排序后只需要检查较短两边之和是否大于最长边。", "从大到小枚举最长边的下标。", "在最长边左侧，使用一左一右两个指针。", "若两端的和足够大，中间任意位置搭配右端也可行。"],
  functionName: "triangleNumber",
  compare: "exact",
  cppArgTypes: ["std::vector<int>"],
  description: `从非负整数数组中选取三个不同的下标，用对应的值作为边长。求能组成非退化三角形的下标组合数。下标不同即视为不同选择。

### 示例

- 输入：\`nums = [2, 2, 3, 4]\`，输出：\`3\`
- 输入：\`nums = [4, 2, 3, 4]\`，输出：\`4\`

### 数据范围

1 ≤ 数组长度 ≤ 1000，元素在 0 到 1000 之间。

### ACM 模式输入输出格式

- 输入：第一行 n，第二行 n 个整数。
- 输出：输出一个整数。

ACM 输入示例：
\`\`\`
4
2 2 3 4
\`\`\`

ACM 输出示例：
\`\`\`
3
\`\`\`
`,
  tests: [
    {"args": [[2, 2, 3, 4]], "expected": 3},
    {"args": [[4, 2, 3, 4]], "expected": 4},
    {"args": [[1]], "expected": 0},
    {"args": [[1, 2]], "expected": 0},
    {"args": [[1, 2, 3]], "expected": 0},
    {"args": [[0, 1, 1, 1]], "expected": 1},
    {"args": [[0, 0, 0]], "expected": 0},
    {"args": [[2, 2, 2, 2, 2]], "expected": 10},
    {"args": [[1, 3, 4, 5, 8, 10]], "expected": 5},
    {"args": [[1000, 1000, 1000]], "expected": 1},
  ],
  acmTests: [
    {"input": "4\n2 2 3 4\n", "output": "3\n"},
    {"input": "4\n4 2 3 4\n", "output": "4\n"},
    {"input": "1\n1\n", "output": "0\n"},
    {"input": "2\n1 2\n", "output": "0\n"},
    {"input": "3\n1 2 3\n", "output": "0\n"},
    {"input": "4\n0 1 1 1\n", "output": "1\n"},
    {"input": "3\n0 0 0\n", "output": "0\n"},
    {"input": "5\n2 2 2 2 2\n", "output": "10\n"},
    {"input": "6\n1 3 4 5 8 10\n", "output": "5\n"},
    {"input": "3\n1000 1000 1000\n", "output": "1\n"},
  ],
  templates: {
    core: {
      python: `def triangleNumber(nums):
    pass
`,
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function triangleNumber(nums) {
    // TODO
}
`,
      cpp: `int triangleNumber(vector<int>& nums) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "第一行 n，第二行 n 个整数"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
n = int(input())
nums = list(map(int, input().split()))
print(triangleNumber(nums))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const nums = lines[1].split(' ').map(Number);
console.log(triangleNumber(nums));
`,
      cpp: `${headers}${cpp}
int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (auto &x : nums) cin >> x;
    cout << triangleNumber(nums);
    return 0;
}
`,
    },
  },
  idea: "固定最长边，利用短边有序性一次确定多个可行组合。",
  explanation: "固定最长边和次长边。如果最小候选与次长边的和已经足够，换成更长的短边仍然可行。否则最小候选配任何更小的次长边都失败。\n\n[2,2,3,4] 以 4 为最长边时，2+3 大于 4，一次算出两组。以 3 为最长边还可取两个 2，总数是 3。\n\n边长之和恰好等于第三边时三点共线，不算三角形。相同边长的不同下标仍应分别计数。",
};
