#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <deque>
#include <list>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <climits>
#include <utility>
using namespace std;

int orangesRotting(vector<vector<int>>& grid) {
  int m = grid.size(), n = grid[0].size();
  queue<pair<int, int>> q; // 多源 BFS：所有初始腐烂橘子同时入队
  int fresh = 0;
  for (int r = 0; r < m; r++) {
    for (int c = 0; c < n; c++) {
      if (grid[r][c] == 2) q.push({r, c});
      else if (grid[r][c] == 1) fresh++;
    }
  }
  const int dirs[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
  int minutes = 0;
  while (!q.empty() && fresh > 0) {
    int size = q.size(); // 当前这一层（同一分钟腐烂的橘子）
    for (int i = 0; i < size; i++) {
      auto [r, c] = q.front();
      q.pop();
      for (const auto& d : dirs) {
        int nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] == 1) {
          grid[nr][nc] = 2; // 感染并充当 visited 标记
          fresh--;
          q.push({nr, nc});
        }
      }
    }
    minutes++; // 每处理完一层，时间过去一分钟
  }
  return fresh == 0 ? minutes : -1; // 还有新鲜橘子剩下说明烂不到
}
