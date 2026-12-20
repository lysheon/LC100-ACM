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

string longestPalindrome(string s) {
    int start = 0, maxLen = 0;
    // 从中心 (l, r) 向两侧扩展，返回得到的回文长度
    auto expand = [&](int l, int r) {
        while (l >= 0 && r < (int)s.size() && s[l] == s[r]) {
            l--;
            r++;
        }
        return r - l - 1; // 循环结束时 l、r 停在失配位置，回文在开区间 (l, r)
    };
    for (int i = 0; i < (int)s.size(); i++) {
        int len = max(expand(i, i), expand(i, i + 1)); // 奇数 / 偶数两种中心
        if (len > maxLen) {
            maxLen = len;
            start = i - (len - 1) / 2; // 统一的回文起点公式
        }
    }
    return s.substr(start, maxLen);
}
