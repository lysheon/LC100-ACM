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

    // 从右上角开始阶梯搜索：偏大左移，偏小下移
    int i = 0, j = n - 1;
    bool found = false;
    while (i < m && j >= 0) {
        if (matrix[i][j] == target) {
            found = true;
            break;
        }
        if (matrix[i][j] > target) j--;
        else i++;
    }
    cout << (found ? "true" : "false") << endl;
    return 0;
}
