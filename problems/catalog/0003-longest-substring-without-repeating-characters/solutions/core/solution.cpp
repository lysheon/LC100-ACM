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

int lengthOfLongestSubstring(string s) {
    unordered_map<char, int> last; // 字符 -> 最近一次出现的下标
    int left = 0; // 窗口左边界
    int best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        char ch = s[right];
        // ch 在窗口内出现过：左边界跳到它上次出现位置的右边
        auto it = last.find(ch);
        if (it != last.end() && it->second >= left) {
            left = it->second + 1;
        }
        last[ch] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
