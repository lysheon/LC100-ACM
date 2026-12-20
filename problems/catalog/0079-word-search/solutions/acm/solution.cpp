#include <iostream>
#include <vector>
#include <string>
#include <functional>
using namespace std;

int main() {
    int m, n;
    cin >> m >> n;
    vector<string> board(m);
    for (int i = 0; i < m; i++) cin >> board[i];
    string word;
    cin >> word;

    function<bool(int, int, int)> dfs = [&](int i, int j, int k) -> bool {
        if (k == (int)word.size()) return true;
        if (i < 0 || i >= m || j < 0 || j >= n || board[i][j] != word[k]) return false;
        char tmp = board[i][j];
        board[i][j] = '#'; // 原地标记，防止同一路径重复访问
        bool found = dfs(i + 1, j, k + 1) || dfs(i - 1, j, k + 1)
                  || dfs(i, j + 1, k + 1) || dfs(i, j - 1, k + 1);
        board[i][j] = tmp; // 恢复现场
        return found;
    };

    bool ok = false;
    for (int i = 0; i < m && !ok; i++)
        for (int j = 0; j < n && !ok; j++)
            if (dfs(i, j, 0)) ok = true;
    cout << (ok ? "true" : "false") << '\n';
    return 0;
}
