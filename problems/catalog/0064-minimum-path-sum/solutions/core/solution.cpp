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
using namespace std;

int minPathSum(vector<vector<int>>& grid) {
    int m = (int)grid.size(), n = (int)grid[0].size();
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (i == 0 && j == 0) continue; // 起点本身就是初值
            int up = i > 0 ? grid[i - 1][j] : INT_MAX;   // 从上方来
            int left = j > 0 ? grid[i][j - 1] : INT_MAX; // 从左方来
            grid[i][j] += min(up, left); // f(i, j) = grid[i][j] + min(f(i-1, j), f(i, j-1))
        }
    }
    return grid[m - 1][n - 1];
}
