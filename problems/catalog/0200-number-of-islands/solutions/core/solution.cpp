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
#include <functional>
using namespace std;

int numIslands(vector<vector<string>>& grid) {
    int m = grid.size(), n = grid[0].size();
    vector<vector<string>> g = grid; // 复制一份，避免修改原始数据
    int count = 0;
    function<void(int, int)> dfs = [&](int r, int c) {
        if (r < 0 || r >= m || c < 0 || c >= n || g[r][c] != "1") return;
        g[r][c] = "0"; // 就地淹没，避免重复访问
        dfs(r + 1, c);
        dfs(r - 1, c);
        dfs(r, c + 1);
        dfs(r, c - 1);
    };
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (g[r][c] == "1") {
                count++;   // 发现一座新岛屿
                dfs(r, c); // 把整座岛屿淹没
            }
        }
    }
    return count;
}
