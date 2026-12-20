#include <iostream>
#include <string>
#include <vector>
#include <functional>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<vector<string>> res;
    vector<int> cols(n, -1); // cols[r] 为第 r 行皇后所在列
    vector<bool> usedCol(n, false);
    vector<bool> usedD1(2 * n - 1, false); // 主对角线：r - c 为定值
    vector<bool> usedD2(2 * n - 1, false); // 副对角线：r + c 为定值
    function<void(int)> dfs = [&](int r) {
        if (r == n) {
            vector<string> board;
            for (int c : cols) board.push_back(string(c, '.') + 'Q' + string(n - c - 1, '.'));
            res.push_back(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            int d1 = r - c + n - 1; // 加 n - 1 使下标非负
            int d2 = r + c;
            if (usedCol[c] || usedD1[d1] || usedD2[d2]) continue;
            cols[r] = c;
            usedCol[c] = usedD1[d1] = usedD2[d2] = true;
            dfs(r + 1);
            usedCol[c] = usedD1[d1] = usedD2[d2] = false; // 撤销标记
        }
    };
    dfs(0);

    // 每个方案连续输出 n 行，方案之间空一行；无解时自然没有输出
    for (int i = 0; i < (int)res.size(); i++) {
        if (i > 0) cout << '\n';
        for (const string& row : res[i]) cout << row << '\n';
    }
    return 0;
}
