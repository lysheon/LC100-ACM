#include <bits/stdc++.h>
using namespace std;

vector<string> restoreIpAddresses(string s) {
    vector<string> ans, path;
    function<void(int)> dfs = [&](int i) {
        int k = 4 - path.size(), left = int(s.size()) - i;
        if (left < k || left > 3 * k) return;
        if (!k) {
            ans.push_back(path[0]+"."+path[1]+"."+path[2]+"."+path[3]);
            return;
        }
        for (int n = 1; n <= 3 && i + n <= s.size(); ++n) {
            string part = s.substr(i, n);
            if ((n > 1 && s[i] == '0') || stoi(part) > 255) break;
            path.push_back(part);
            dfs(i + n);
            path.pop_back();
        }
    };
    dfs(0);
    return ans;
}

int main() {
    string s;
    getline(cin, s);
    auto ans = restoreIpAddresses(s);
    sort(ans.begin(), ans.end());
    for (int i = 0; i < ans.size(); ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    return 0;
}
