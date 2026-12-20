#include <iostream>
#include <vector>
using namespace std;

int main() {
    int m, n;
    cin >> m >> n;
    vector<vector<int>> matrix(m, vector<int>(n));
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) cin >> matrix[i][j];

    vector<int> result;
    int top = 0, bottom = m - 1;
    int left = 0, right = n - 1;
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

    for (int i = 0; i < (int)result.size(); i++) {
        if (i) cout << ' ';
        cout << result[i];
    }
    cout << '\n';
    return 0;
}
