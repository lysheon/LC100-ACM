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
#include <functional>
using namespace std;

vector<vector<string>> partition(string s) {
    vector<vector<string>> res;
    vector<string> path; // 当前已经切出的回文段

    // 双指针判断 s[l..r] 是否回文
    auto isPal = [&](int l, int r) {
        while (l < r) {
            if (s[l] != s[r]) return false;
            l++;
            r--;
        }
        return true;
    };

    // 从下标 start 开始往后切
    function<void(int)> dfs = [&](int start) {
        if (start == (int)s.size()) {
            res.push_back(path); // 注意存拷贝
            return;
        }
        for (int end = start; end < (int)s.size(); end++) {
            if (isPal(start, end)) {
                path.push_back(s.substr(start, end - start + 1));
                dfs(end + 1);
                path.pop_back(); // 撤销选择
            }
        }
    };
    dfs(0);
    return res;
}
