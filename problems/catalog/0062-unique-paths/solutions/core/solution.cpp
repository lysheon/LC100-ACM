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

int uniquePaths(int m, int n) {
    vector<int> dp(n, 1); // dp[j]：到达当前行第 j 列的路径数，初始为第一行
    for (int i = 1; i < m; i++) {
        for (int j = 1; j < n; j++) {
            dp[j] += dp[j - 1]; // f(i, j) = f(i-1, j) + f(i, j-1)
        }
    }
    return dp[n - 1];
}
