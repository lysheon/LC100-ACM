#include <iostream>
#include <vector>
#include <climits>
using namespace std;

int main() {
    int m, n;
    cin >> m >> n;
    vector<vector<int>> grid(m, vector<int>(n));
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) cin >> grid[i][j];

    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (i == 0 && j == 0) continue;
            int up = i > 0 ? grid[i - 1][j] : INT_MAX;
            int left = j > 0 ? grid[i][j - 1] : INT_MAX;
            grid[i][j] += min(up, left);
        }
    }
    cout << grid[m - 1][n - 1] << "\n";
    return 0;
}
