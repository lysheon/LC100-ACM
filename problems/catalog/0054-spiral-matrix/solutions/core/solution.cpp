#include <vector>
using namespace std;

vector<int> spiralOrder(vector<vector<int>> matrix) {
    vector<int> result;
    int top = 0, bottom = (int)matrix.size() - 1;
    int left = 0, right = (int)matrix[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) result.push_back(matrix[top][j]); // 上边：从左到右
        top++;
        for (int i = top; i <= bottom; i++) result.push_back(matrix[i][right]); // 右边：从上到下
        right--;
        if (top <= bottom) { // 防止只剩一行时重复输出
            for (int j = right; j >= left; j--) result.push_back(matrix[bottom][j]); // 下边：从右到左
            bottom--;
        }
        if (left <= right) { // 防止只剩一列时重复输出
            for (int i = bottom; i >= top; i--) result.push_back(matrix[i][left]); // 左边：从下到上
            left++;
        }
    }
    return result;
}
