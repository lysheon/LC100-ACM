#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    // 必须用 getline 读取整行，空串用例只有空行
    string s;
    getline(cin, s);

    int start = 0, maxLen = 0;
    // 从中心 (l, r) 向两侧扩展，返回得到的回文长度
    auto expand = [&](int l, int r) {
        while (l >= 0 && r < (int)s.size() && s[l] == s[r]) {
            l--;
            r++;
        }
        return r - l - 1;
    };
    for (int i = 0; i < (int)s.size(); i++) {
        int len = max(expand(i, i), expand(i, i + 1));
        if (len > maxLen) {
            maxLen = len;
            start = i - (len - 1) / 2;
        }
    }
    cout << s.substr(start, maxLen) << "\n";
    return 0;
}
