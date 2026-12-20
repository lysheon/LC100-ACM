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

int minDistance(string word1, string word2) {
    int m = (int)word1.size(), n = (int)word2.size();
    // dp[i][j]：word1 前 i 个字符转换成 word2 前 j 个字符的最少操作数
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= m; i++) dp[i][0] = i; // word2 为空：只能全删
    for (int j = 0; j <= n; j++) dp[0][j] = j; // word1 为空：只能全插入
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (word1[i - 1] == word2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1]; // 末位相同，不产生操作
            } else {
                dp[i][j] = min({dp[i - 1][j],    // 删除 word1[i-1]
                                dp[i][j - 1],    // 在 word1 末尾插入 word2[j-1]
                                dp[i - 1][j - 1] // 把 word1[i-1] 替换为 word2[j-1]
                               }) + 1;
            }
        }
    }
    return dp[m][n];
}
