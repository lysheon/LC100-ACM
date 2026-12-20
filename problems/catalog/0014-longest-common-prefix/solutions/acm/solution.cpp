#include <bits/stdc++.h>
using namespace std;

string longestCommonPrefix(vector<string>& strs) {
    for (int i = 0; i < strs[0].size(); i++)
        for (const auto& s : strs)
            if (i == s.size() || s[i] != strs[0][i])
                return strs[0].substr(0, i);
    return strs[0];
}

int main() {
    int n;
    cin >> n;
    cin.ignore();
    vector<string> strs(n);
    for (auto &s : strs) getline(cin, s);
    cout << longestCommonPrefix(strs);
    return 0;
}
