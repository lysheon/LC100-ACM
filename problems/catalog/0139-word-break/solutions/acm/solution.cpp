#include <iostream>
#include <string>
#include <vector>
#include <unordered_set>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    int m;
    cin >> m;
    vector<string> wordDict(m);
    for (int i = 0; i < m; i++) cin >> wordDict[i];

    unordered_set<string> words(wordDict.begin(), wordDict.end());
    int n = (int)s.size();
    // dp[i] = s 的前 i 个字符能否由字典单词拼成
    vector<bool> dp(n + 1, false);
    dp[0] = true;
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j < i; j++) {
            if (dp[j] && words.count(s.substr(j, i - j))) {
                dp[i] = true;
                break;
            }
        }
    }
    cout << (dp[n] ? "true" : "false") << "\n";
    return 0;
}
