// 88. 合并两个有序数组
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def merge(nums1, m, nums2, n):
    i, j = m - 1, n - 1
    for k in range(m + n - 1, -1, -1):
        if j < 0:
            break
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[k] = nums1[i]
            i -= 1
        else:
            nums1[k] = nums2[j]
            j -= 1
`;

const javascript = `function merge(nums1, m, nums2, n) {
    let i = m - 1, j = n - 1;
    for (let k = m + n - 1; j >= 0; k--) {
        nums1[k] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
    }
}
`;

const cpp = `void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
    int i = m - 1, j = n - 1;
    for (int k = m + n - 1; j >= 0; --k)
        nums1[k] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
}
`;

export default {
  id: 88,
  title: "合并两个有序数组",
  slug: "merge-sorted-array",
  difficulty: "easy",
  tags: ["数组", "双指针", "排序"],
  hints: ["从前面写入，可能覆盖还没读取的元素。", "末尾恰好有 n 个空位可以用。", "比较两个有效区间的末尾，把更大的放到写指针处。", "第二个数组耗尽时，第一个数组的剩余部分已在原位。"],
  functionName: "merge",
  compare: "exact",
  resultKind: "inputArray",
  cppArgTypes: ["std::vector<int>", null, "std::vector<int>", null],
  description: `两个数组的有效部分均已升序排列。nums1 的前 m 项有效，末尾另外留有 n 个零。把 nums2 的 n 项合入 nums1，直接修改 nums1，保持非递减顺序，无需返回值。

### 示例

- 输入：\`nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n = 3\`，输出：\`[1, 2, 2, 3, 5, 6]\`
- 输入：\`nums1 = [0], m = 0, nums2 = [1], n = 1\`，输出：\`[1]\`

### 数据范围

0 ≤ m, n ≤ 200，1 ≤ m + n ≤ 200，元素绝对值不超过 10⁹。

### ACM 模式输入输出格式

- 输入：第一行 m 和 n，第二行 m 个整数，第三行 n 个整数。长度为零时保留空行。
- 输出：一行输出结果数组，元素以空格分隔。

ACM 输入示例：
\`\`\`
3 3
1 2 3
2 5 6
\`\`\`

ACM 输出示例：
\`\`\`
1 2 2 3 5 6
\`\`\`
`,
  tests: [
    {"args": [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], "expected": [1, 2, 2, 3, 5, 6]},
    {"args": [[0], 0, [1], 1], "expected": [1]},
    {"args": [[1], 1, [], 0], "expected": [1]},
    {"args": [[-4, -1, 0, 0, 0], 2, [-3, 0, 1], 3], "expected": [-4, -3, -1, 0, 1]},
    {"args": [[0, 0, 0], 2, [0], 1], "expected": [0, 0, 0]},
    {"args": [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3], "expected": [1, 2, 3, 4, 5, 6]},
    {"args": [[1, 0], 1, [2], 1], "expected": [1, 2]},
    {"args": [[3, 0], 1, [3], 1], "expected": [3, 3]},
    {"args": [[-1000000000, 0], 1, [1000000000], 1], "expected": [-1000000000, 1000000000]},
  ],
  acmTests: [
    {"input": "3 3\n1 2 3\n2 5 6\n", "output": "1 2 2 3 5 6\n"},
    {"input": "0 1\n\n1\n", "output": "1\n"},
    {"input": "1 0\n1\n\n", "output": "1\n"},
    {"input": "2 3\n-4 -1\n-3 0 1\n", "output": "-4 -3 -1 0 1\n"},
    {"input": "2 1\n0 0\n0\n", "output": "0 0 0\n"},
    {"input": "3 3\n4 5 6\n1 2 3\n", "output": "1 2 3 4 5 6\n"},
    {"input": "1 1\n1\n2\n", "output": "1 2\n"},
    {"input": "1 1\n3\n3\n", "output": "3 3\n"},
    {"input": "1 1\n-1000000000\n1000000000\n", "output": "-1000000000 1000000000\n"},
  ],
  templates: {
    core: {
      python: `def merge(nums1, m, nums2, n):
    pass
`,
      javascript: `/**
 * @param {number[]} nums1
 * @param {number} m
 * @param {number[]} nums2
 * @param {number} n
 * @return {void}
 */
function merge(nums1, m, nums2, n) {
    // TODO
}
`,
      cpp: `void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
    // TODO
}
`,
    },
    acm: {"inputFormat": "第一行 m 和 n，第二行 m 个整数，第三行 n 个整数。长度为零时保留空行"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
m, n = map(int, input().split())
nums1 = list(map(int, input().split())) + [0] * n
nums2 = list(map(int, input().split()))
merge(nums1, m, nums2, n)
print(*nums1)
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const [m, n] = lines[0].split(' ').map(Number);
const nums1 = lines[1].split(' ').slice(0, m).map(Number).concat(Array(n).fill(0));
const nums2 = lines[2].split(' ').slice(0, n).map(Number);
merge(nums1, m, nums2, n);
console.log(nums1.join(' '));
`,
      cpp: `${headers}${cpp}
int main() {
    int m, n;
    cin >> m >> n;
    vector<int> nums1(m + n), nums2(n);
    for (int i = 0; i < m; i++) cin >> nums1[i];
    for (auto &x : nums2) cin >> x;
    merge(nums1, m, nums2, n);
    auto ans = nums1;
    for (int i = 0; i < ans.size(); ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    return 0;
}
`,
    },
  },
  idea: "比较两个尾部的值，依次确定最终数组从右往左的每个位置。",
  explanation: "设 i 和 j 是两个数组末尾没处理的位置，下一次写入位置是 i + j + 1。只要 j 非负，写位置就在 i 右边。\n\n合并 [1,2,3,0,0,0] 与 [2,5,6]，先放 6、5，再把 3 移到下标 3，最后放入第二个数组的 2。\n\n不能用值为 0 判断空位。只有下标和 m 决定有效范围，m 为 0 时也要复制完第二个数组。",
};
