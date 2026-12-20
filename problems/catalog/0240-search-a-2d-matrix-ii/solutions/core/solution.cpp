#include <vector>
using namespace std;

bool searchMatrix(vector<vector<int>>& matrix, int target) {
    int m = matrix.size();
    int n = matrix[0].size();
    int i = 0, j = n - 1;  // 从右上角出发
    while (i < m && j >= 0) {
        if (matrix[i][j] == target) return true;
        if (matrix[i][j] > target) {
            j--;  // 该列下方的元素都更大，排除整列
        } else {
            i++;  // 该行左侧的元素都更小，排除整行
        }
    }
    return false;
}
