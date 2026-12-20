// 704. 二分查找
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def search(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = (l + r) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1
`;

const javascript = `function search(nums, target) {
    let l = 0, r = nums.length - 1;
    while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        if (nums[mid] === target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}
`;

const cpp = `int search(vector<int>& nums, int target) {
    int l = 0, r = int(nums.size()) - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}
`;

export default {
  id: 704,
  title: "二分查找",
  slug: "binary-search",
  difficulty: "easy",
  tags: ["数组", "二分查找"],
  hints: ["有序性允许一次排除一半候选。", "先约定左右端点是否属于区间。", "中间值太小时，从中点右侧继续找。", "使用闭区间时，左右端点相等仍需检查。"],
  functionName: "search",
  compare: "exact",
  cppArgTypes: ["std::vector<int>", null],
  description: `给定严格递增的整数数组 nums 和目标值 target，返回目标所在的下标（从 0 开始），未找到则返回 −1。要求时间复杂度为 O(log n)。

### 示例

- 输入：\`nums = [-1, 0, 3, 5, 9, 12], target = 9\`，输出：\`4\`
- 输入：\`nums = [-1, 0, 3, 5, 9, 12], target = 2\`，输出：\`-1\`

### 数据范围

数组长度在 1 到 10000 之间，元素与目标值的绝对值均小于 10000。

### ACM 模式输入输出格式

- 输入：第一行 n，第二行 n 个整数，第三行 target。
- 输出：输出一个整数。

ACM 输入示例：
\`\`\`
6
-1 0 3 5 9 12
9
\`\`\`

ACM 输出示例：
\`\`\`
4
\`\`\`
`,
  tests: [
    {"args": [[-1, 0, 3, 5, 9, 12], 9], "expected": 4},
    {"args": [[-1, 0, 3, 5, 9, 12], 2], "expected": -1},
    {"args": [[1], 1], "expected": 0},
    {"args": [[1], 2], "expected": -1},
    {"args": [[0, 4], 0], "expected": 0},
    {"args": [[0, 4], 4], "expected": 1},
    {"args": [[0, 4], -1], "expected": -1},
    {"args": [[-7, -3, -1], -3], "expected": 1},
    {"args": [[1, 3, 5, 7], 8], "expected": -1},
  ],
  acmTests: [
    {"input": "6\n-1 0 3 5 9 12\n9\n", "output": "4\n"},
    {"input": "6\n-1 0 3 5 9 12\n2\n", "output": "-1\n"},
    {"input": "1\n1\n1\n", "output": "0\n"},
    {"input": "1\n1\n2\n", "output": "-1\n"},
    {"input": "2\n0 4\n0\n", "output": "0\n"},
    {"input": "2\n0 4\n4\n", "output": "1\n"},
    {"input": "2\n0 4\n-1\n", "output": "-1\n"},
    {"input": "3\n-7 -3 -1\n-3\n", "output": "1\n"},
    {"input": "4\n1 3 5 7\n8\n", "output": "-1\n"},
  ],
  templates: {
    core: {
      python: `def search(nums, target):
    pass
`,
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */
function search(nums, target) {
    // TODO
}
`,
      cpp: `int search(vector<int>& nums, int target) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "第一行 n，第二行 n 个整数，第三行 target"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
n = int(input())
nums = list(map(int, input().split()))
target = int(input())
print(search(nums, target))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const nums = lines[1].split(' ').map(Number);
const target = Number(lines[2]);
console.log(search(nums, target));
`,
      cpp: `${headers}${cpp}
int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (auto &x : nums) cin >> x;
    int target;
    cin >> target;
    cout << search(nums, target);
    return 0;
}
`,
    },
  },
  idea: "在候选区间中点比较，命中就返回，否则排除中点及无解一侧。",
  explanation: "若中间值小于目标，左侧所有数都更小，可以连同中点一起排除。相反时排除右侧。闭区间为空才表示不存在。\n\n在 [-1,0,3,5,9,12] 查 9。先查下标 2 得到 3，区间缩为 [3,5]，再查下标 4 命中。\n\n闭区间配合 l ≤ r 和 mid ± 1。混用半开区间的更新方式可能漏掉最后一项或死循环。",
};
