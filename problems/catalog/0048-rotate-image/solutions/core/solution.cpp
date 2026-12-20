#include <vector>
#include <algorithm>
using namespace std;

void rotate(vector<vector<int>>& matrix) {
    int n = matrix.size();
    // 第一步：水平翻转（上下翻转），第 i 行与第 n-1-i 行交换
    for (int i = 0; i < n / 2; i++) swap(matrix[i], matrix[n - 1 - i]);
    // 第二步：沿主对角线翻转（转置），交换 matrix[i][j] 与 matrix[j][i]
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            swap(matrix[i][j], matrix[j][i]);
}
