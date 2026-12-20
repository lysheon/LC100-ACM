#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<vector<int>> matrix(n, vector<int>(n));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) cin >> matrix[i][j];

    // 水平翻转（上下翻转）
    for (int i = 0; i < n / 2; i++) swap(matrix[i], matrix[n - 1 - i]);
    // 主对角线翻转（转置）
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            swap(matrix[i][j], matrix[j][i]);

    for (const vector<int>& row : matrix) {
        for (int j = 0; j < n; j++) {
            if (j) cout << ' ';
            cout << row[j];
        }
        cout << '\n';
    }
    return 0;
}
