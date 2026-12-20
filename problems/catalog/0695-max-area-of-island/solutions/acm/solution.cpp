#include <bits/stdc++.h>
using namespace std;

int maxAreaOfIsland(vector<vector<int>>& grid) {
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

int main() {
    int m, n;
    cin >> m >> n;
    vector<vector<int>> grid(m, vector<int>(n));
    for (auto &row : grid) for (auto &x : row) cin >> x;
    cout << maxAreaOfIsland(grid);
    return 0;
}
