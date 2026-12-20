#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <deque>
#include <list>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <climits>
using namespace std;

bool searchMatrix(vector<vector<int>>& matrix, int target) {
    int m = (int)matrix.size();
    int n = (int)matrix[0].size();
    int lo = 0;
    int hi = m * n - 1; // 把矩阵当成一维升序数组
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = matrix[mid / n][mid % n]; // 一维下标换算成二维坐标
        if (v == target) return true;
        if (v < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}
