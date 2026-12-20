// 912. 排序数组
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `from random import randint

def sortArray(nums):
    def sort(lo, hi):
        while lo < hi:
            pivot = nums[randint(lo, hi)]
            lt, i, gt = lo, lo, hi
            while i <= gt:
                if nums[i] < pivot:
                    nums[i], nums[lt] = nums[lt], nums[i]
                    lt += 1
                    i += 1
                elif nums[i] > pivot:
                    nums[i], nums[gt] = nums[gt], nums[i]
                    gt -= 1
                else:
                    i += 1
            if lt - lo < hi - gt:
                sort(lo, lt - 1)
                lo = gt + 1
            else:
                sort(gt + 1, hi)
                hi = lt - 1

    sort(0, len(nums) - 1)
    return nums
`;

const javascript = `function sortArray(nums) {
    function sort(l, r) {
        if (l >= r) return;
        const v = nums[l + Math.floor(Math.random() * (r - l + 1))];
        let i = l, a = l, b = r;
        while (i <= b) {
            if (nums[i] < v) {
                [nums[i], nums[a]] = [nums[a], nums[i]];
                i++; a++;
            } else if (nums[i] > v) {
                [nums[i], nums[b]] = [nums[b], nums[i]];
                b--;
            } else i++;
        }
        sort(l, a - 1);
        sort(b + 1, r);
    }
    sort(0, nums.length - 1);
    return nums;
}
`;

const cpp = `vector<int> sortArray(vector<int>& nums) {
    mt19937 gen(random_device{}());
    auto quick = [&](auto&& self, int l, int r) -> void {
        if (l >= r) return;
        int v = nums[uniform_int_distribution<int>(l, r)(gen)];
        int i = l, a = l, b = r;
        while (i <= b) {
            if (nums[i] < v) swap(nums[i++], nums[a++]);
            else if (nums[i] > v) swap(nums[i], nums[b--]);
            else ++i;
        }
        self(self, l, a - 1);
        self(self, b + 1, r);
    };
    quick(quick, 0, int(nums.size()) - 1);
    return nums;
}
`;

export default {
  id: 912,
  title: "排序数组",
  slug: "sort-an-array",
  difficulty: "medium",
  tags: ["数组", "分治", "排序", "快速排序"],
  hints: ["考虑选一个基准，把元素按大小分区。", "重复值很多时，可以一次确定所有等于基准的元素。", "维护小于区、等于区、未扫描区和大于区。", "交换右端元素后，原位置换来的数仍待检查。"],
  functionName: "sortArray",
  compare: "exact",
  cppArgTypes: ["std::vector<int>"],
  description: `将整数数组 nums 按非递减顺序排列并返回。请手写排序，目标时间复杂度为 O(n log n)。CodeTop 的「手撕快速排序」在这里练习，也可以尝试归并排序。

### 示例

- 输入：\`nums = [5, 2, 3, 1]\`，输出：\`[1, 2, 3, 5]\`
- 输入：\`nums = [5, 1, 1, 2, 0, 0]\`，输出：\`[0, 0, 1, 1, 2, 5]\`

### 数据范围

1 ≤ n ≤ 50000，每个整数介于 −50000 和 50000 之间。

### ACM 模式输入输出格式

- 输入：第一行 n，第二行 n 个整数。
- 输出：一行输出结果数组，元素以空格分隔。

ACM 输入示例：
\`\`\`
4
5 2 3 1
\`\`\`

ACM 输出示例：
\`\`\`
1 2 3 5
\`\`\`
`,
  tests: [
    {"args": [[5, 2, 3, 1]], "expected": [1, 2, 3, 5]},
    {"args": [[5, 1, 1, 2, 0, 0]], "expected": [0, 0, 1, 1, 2, 5]},
    {"args": [[-5]], "expected": [-5]},
    {"args": [[-50000, 50000, 0, -1]], "expected": [-50000, -1, 0, 50000]},
    {"args": [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], "expected": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]},
    {"args": [[2, 1]], "expected": [1, 2]},
    {"args": [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]], "expected": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]},
    {"args": [[25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]], "expected": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]},
    {"args": [[9, 1, -8, 9, 2, 7, 9, -3]], "expected": [-8, -3, 1, 2, 7, 9, 9, 9]},
  ],
  acmTests: [
    {"input": "4\n5 2 3 1\n", "output": "1 2 3 5\n"},
    {"input": "6\n5 1 1 2 0 0\n", "output": "0 0 1 1 2 5\n"},
    {"input": "1\n-5\n", "output": "-5\n"},
    {"input": "4\n-50000 50000 0 -1\n", "output": "-50000 -1 0 50000\n"},
    {"input": "18\n0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0\n", "output": "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0\n"},
    {"input": "2\n2 1\n", "output": "1 2\n"},
    {"input": "18\n0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17\n", "output": "0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17\n"},
    {"input": "26\n25 24 23 22 21 20 19 18 17 16 15 14 13 12 11 10 9 8 7 6 5 4 3 2 1 0\n", "output": "0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25\n"},
    {"input": "8\n9 1 -8 9 2 7 9 -3\n", "output": "-8 -3 1 2 7 9 9 9\n"},
  ],
  templates: {
    core: {
      python: `def sortArray(nums):
    pass
`,
      javascript: `/**
 * @param {number[]} nums
 * @return {number[]}
 */
function sortArray(nums) {
    // TODO
}
`,
      cpp: `vector<int> sortArray(vector<int>& nums) {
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
print(*sortArray(nums))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const nums = lines[1].split(' ').map(Number);
console.log(sortArray(nums).join(' '));
`,
      cpp: `${headers}${cpp}
int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (auto &x : nums) cin >> x;
    auto ans = sortArray(nums);
    for (int i = 0; i < ans.size(); ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    return 0;
}
`,
    },
  },
  idea: "把相等元素一次归位，只递归较短的一边，另一边在循环里继续处理。",
  explanation: "随机选一个基准，把区间切成小于、等于和大于三段。等于段已就位，只递归两侧。每层扫描的工作量与区间长度成正比，随机基准使期望总时间为 O(n log n)。\n\n对 [5,2,5,1] 选 5。分区得到 [2,1] 和 [5,5]，只需再把 [2,1] 排成 [1,2]。\n\n先复制基准的值。若记住下标并在交换后继续读它，比较基准会变化。随机快排最坏仍可能达到 O(n²)。",
};
