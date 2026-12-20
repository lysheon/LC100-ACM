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

string minWindow(string s, string t) {
    unordered_map<char, int> need; // 字符 -> 窗口还缺几个
    for (char ch : t) need[ch]++;
    int missing = (int)t.size(); // 窗口总共还缺多少个字符（含重复计数）
    int start = 0;
    int minLen = INT_MAX;
    int left = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        char c = s[right];
        if (need.count(c)) {
            if (need[c] > 0) missing--; // 真正补上了一个缺口
            need[c]--;
        }
        while (missing == 0) { // 窗口已覆盖 t，尝试收缩左边界
            if (right - left + 1 < minLen) {
                minLen = right - left + 1;
                start = left;
            }
            char d = s[left];
            if (need.count(d)) {
                need[d]++;
                if (need[d] > 0) missing++; // d 从富余变成缺失
            }
            left++;
        }
    }
    return minLen == INT_MAX ? "" : s.substr(start, minLen);
}
