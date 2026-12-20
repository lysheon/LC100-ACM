#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;

    // dp[i] = 和为 i 的完全平方数的最少数量
    vector<int> dp(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int best = i;  // 上界：i 个 1 相加
        for (int j = 1; j * j <= i; j++) {
            best = min(best, dp[i - j * j]);
        }
        dp[i] = best + 1;
    }
    cout << dp[n] << endl;
    return 0;
}
