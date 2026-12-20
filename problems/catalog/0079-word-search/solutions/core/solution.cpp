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

bool exist(vector<vector<string>>& board, string word) {
    int m = board.size(), n = board[0].size();

    // 在格子 (i, j) 处尝试匹配 word[k]
    function<bool(int, int, int)> dfs = [&](int i, int j, int k) -> bool {
        if (k == (int)word.size()) return true; // 整个单词匹配完成
        if (i < 0 || i >= m || j < 0 || j >= n || board[i][j][0] != word[k]) return false;
        string tmp = board[i][j];
        board[i][j] = "#"; // 原地标记，防止同一路径重复访问
        bool found = dfs(i + 1, j, k + 1) || dfs(i - 1, j, k + 1)
                  || dfs(i, j + 1, k + 1) || dfs(i, j - 1, k + 1);
        board[i][j] = tmp; // 恢复现场
        return found;
    };

    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            if (dfs(i, j, 0)) return true;
    return false;
}
