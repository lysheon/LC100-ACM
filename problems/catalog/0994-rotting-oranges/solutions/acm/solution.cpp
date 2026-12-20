#include <iostream>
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

int main() {
  int m, n;
  cin >> m >> n;
  vector<vector<int>> grid(m, vector<int>(n));
  for (int i = 0; i < m; i++)
    for (int j = 0; j < n; j++) cin >> grid[i][j];

  queue<pair<int, int>> q;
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
    int size = q.size();
    for (int i = 0; i < size; i++) {
      auto [r, c] = q.front();
      q.pop();
      for (const auto& d : dirs) {
        int nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] == 1) {
          grid[nr][nc] = 2;
          fresh--;
          q.push({nr, nc});
        }
      }
    }
    minutes++;
  }
  cout << (fresh == 0 ? minutes : -1) << '\n';
  return 0;
}
