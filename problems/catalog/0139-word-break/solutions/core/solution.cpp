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

bool wordBreak(string s, vector<string> wordDict) {
    unordered_set<string> words(wordDict.begin(), wordDict.end());
    int n = (int)s.size();
    // dp[i] = s 的前 i 个字符能否由字典单词拼成
    vector<bool> dp(n + 1, false);
    dp[0] = true; // 空前缀视为可拆分
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j < i; j++) {
            if (dp[j] && words.count(s.substr(j, i - j))) {
                dp[i] = true;
                break;
            }
        }
    }
    return dp[n];
}
