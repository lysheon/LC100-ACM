// 695. 岛屿的最大面积
const headers = `#include <bits/stdc++.h>
using namespace std;

`;

const python = `def maxAreaOfIsland(grid):
    m, n = len(grid), len(grid[0])
    ans = 0
    for i in range(m):
        for j in range(n):
            if not grid[i][j]:
                continue
            grid[i][j] = 0
            stack, area = [(i, j)], 0
            while stack:
                x, y = stack.pop()
                area += 1
                for a, b in ((x-1,y), (x+1,y), (x,y-1), (x,y+1)):
                    if 0 <= a < m and 0 <= b < n and grid[a][b]:
                        grid[a][b] = 0
                        stack.append((a, b))
            ans = max(ans, area)
    return ans
`;

const javascript = `function maxAreaOfIsland(grid) {
    let ans = 0;
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            if (!grid[i][j]) continue;
            grid[i][j] = 0;
            const stack = [[i, j]];
            let size = 0;
            while (stack.length) {
                const [x, y] = stack.pop();
                size++;
                for (const [a, b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
                    if (grid[a]?.[b] === 1) {
                        grid[a][b] = 0;
                        stack.push([a, b]);
                    }
                }
            }
            ans = Math.max(ans, size);
        }
    }
    return ans;
}
`;

const cpp = `int maxAreaOfIsland(vector<vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size(), ans = 0;
    int d[] = {-1, 0, 1, 0, -1};
    for (int i = 0; i < m; ++i) for (int j = 0; j < n; ++j) {
        if (!grid[i][j]) continue;
        stack<pair<int, int>> st;
        st.push({i, j});
        grid[i][j] = 0;
        int area = 0;
        while (!st.empty()) {
            auto [x, y] = st.top(); st.pop();
            ++area;
            for (int k = 0; k < 4; ++k) {
                int a = x + d[k], b = y + d[k+1];
                if (a >= 0 && a < m && b >= 0 && b < n && grid[a][b]) {
                    grid[a][b] = 0;
                    st.push({a, b});
                }
            }
        }
        ans = max(ans, area);
    }
    return ans;
}
`;

export default {
  id: 695,
  title: "岛屿的最大面积",
  slug: "max-area-of-island",
  difficulty: "medium",
  tags: ["矩阵", "深度优先搜索", "广度优先搜索"],
  hints: ["一个岛屿对应一个四连通分量。", "扫描到未访问的陆地时，启动一次独立搜索。", "把刚加入栈的格子改成 0，避免重复加入。", "每次搜索结束后更新最大面积，别把不同岛屿累加。"],
  functionName: "maxAreaOfIsland",
  compare: "exact",
  cppArgTypes: ["std::vector<std::vector<int>>"],
  description: `网格中的整数 1 表示陆地，0 表示水。上下左右相邻的陆地属于同一个岛屿。返回最大岛屿包含的格子数量。没有陆地时返回 0。

### 示例

- 输入：\`grid = [[1, 1, 0, 0, 0], [0, 1, 0, 1, 1], [0, 0, 0, 1, 1]]\`，输出：\`4\`
- 输入：\`grid = [[0, 0, 0, 0]]\`，输出：\`0\`

### 数据范围

行数和列数均为 1 到 50。对角相接不算连通。

### ACM 模式输入输出格式

- 输入：第一行行数和列数，后续每行是空格分隔的 0 或 1。
- 输出：输出一个整数。

ACM 输入示例：
\`\`\`
3 5
1 1 0 0 0
0 1 0 1 1
0 0 0 1 1
\`\`\`

ACM 输出示例：
\`\`\`
4
\`\`\`
`,
  tests: [
    {"args": [[[1, 1, 0, 0, 0], [0, 1, 0, 1, 1], [0, 0, 0, 1, 1]]], "expected": 4},
    {"args": [[[0, 0, 0, 0]]], "expected": 0},
    {"args": [[[1]]], "expected": 1},
    {"args": [[[1, 0], [0, 1]]], "expected": 1},
    {"args": [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], "expected": 8},
    {"args": [[[1], [1], [1], [0], [1]]], "expected": 3},
    {"args": [[[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]], "expected": 10},
    {"args": [[[1, 0, 1], [1, 1, 1], [1, 0, 1]]], "expected": 7},
    {"args": [[[1, 1, 0], [0, 1, 0], [0, 1, 1]]], "expected": 5},
  ],
  acmTests: [
    {"input": "3 5\n1 1 0 0 0\n0 1 0 1 1\n0 0 0 1 1\n", "output": "4\n"},
    {"input": "1 4\n0 0 0 0\n", "output": "0\n"},
    {"input": "1 1\n1\n", "output": "1\n"},
    {"input": "2 2\n1 0\n0 1\n", "output": "1\n"},
    {"input": "3 3\n1 1 1\n1 0 1\n1 1 1\n", "output": "8\n"},
    {"input": "5 1\n1\n1\n1\n0\n1\n", "output": "3\n"},
    {"input": "2 5\n1 1 1 1 1\n1 1 1 1 1\n", "output": "10\n"},
    {"input": "3 3\n1 0 1\n1 1 1\n1 0 1\n", "output": "7\n"},
    {"input": "3 3\n1 1 0\n0 1 0\n0 1 1\n", "output": "5\n"},
  ],
  templates: {
    core: {
      python: `def maxAreaOfIsland(grid):
    pass
`,
      javascript: `/**
 * @param {number[][]} grid
 * @return {number}
 */
function maxAreaOfIsland(grid) {
    // TODO
}
`,
      cpp: `int maxAreaOfIsland(vector<vector<int>>& grid) {
    // TODO
    return {};
}
`,
    },
    acm: {"inputFormat": "第一行行数和列数，后续每行是空格分隔的 0 或 1"},
  },
  solutions: {
    core: { python, javascript, cpp: headers + cpp },
    acm: {
      python: `${python}
m, n = map(int, input().split())
grid = [list(map(int, input().split())) for _ in range(m)]
print(maxAreaOfIsland(grid))
`,
      javascript: `${javascript}
const lines = require('node:fs').readFileSync(0, 'utf8').split(/\\r?\\n/);
const [m, n] = lines[0].split(' ').map(Number);
const grid = lines.slice(1, m + 1).map(row => row.split(' ').map(Number));
console.log(maxAreaOfIsland(grid));
`,
      cpp: `${headers}${cpp}
int main() {
    int m, n;
    cin >> m >> n;
    vector<vector<int>> grid(m, vector<int>(n));
    for (auto &row : grid) for (auto &x : row) cin >> x;
    cout << maxAreaOfIsland(grid);
    return 0;
}
`,
    },
  },
  idea: "每遇到一块新陆地，使用栈遍历其整个连通分量，取最大计数。",
  explanation: "只有值为 1 的格子可以加入待访问栈，加入时立刻改成 0。弹出一次就计一个单位面积，每个格子的邻居最多检查四次。\n\n示例左上方有三格相连，右下方四格相连。两次遍历分别得到 3 与 4，取较大值 4。\n\n仅允许四个方向。长条岛屿可能让递归太深，用显式栈可以避免这个问题。",
};
