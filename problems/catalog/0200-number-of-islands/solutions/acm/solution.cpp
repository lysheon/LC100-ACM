#include <iostream>
#include <string>
#include <vector>
#include <functional>
using namespace std;

int main() {
    int m, n;
    cin >> m >> n;
    vector<string> grid(m);
    for (int i = 0; i < m; i++) cin >> grid[i];

    int count = 0;
    function<void(int, int)> dfs = [&](int r, int c) {
        if (r < 0 || r >= m || c < 0 || c >= n || grid[r][c] != '1') return;
        grid[r][c] = '0'; // 就地淹没，避免重复访问
        dfs(r + 1, c);
        dfs(r - 1, c);
        dfs(r, c + 1);
        dfs(r, c - 1);
    };
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == '1') {
                count++;   // 发现一座新岛屿
                dfs(r, c); // 把整座岛屿淹没
            }
        }
    }

    cout << count << endl;
    return 0;
}
