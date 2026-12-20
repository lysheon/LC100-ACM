#include <iostream>
#include <vector>
using namespace std;

int main() {
    int m, n;
    cin >> m >> n;
    vector<vector<int>> matrix(m, vector<int>(n));
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) cin >> matrix[i][j];
    int target;
    cin >> target;

    // 把矩阵当成一维升序数组做二分
    int lo = 0;
    int hi = m * n - 1;
    bool found = false;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = matrix[mid / n][mid % n];
        if (v == target) {
            found = true;
            break;
        }
        if (v < target) lo = mid + 1;
        else hi = mid - 1;
    }
    cout << (found ? "true" : "false") << "\n";
    return 0;
}
