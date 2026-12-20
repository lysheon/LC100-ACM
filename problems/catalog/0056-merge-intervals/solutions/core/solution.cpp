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

vector<vector<int>> merge(vector<vector<int>>& intervals) {
    // 按左端点排序，保证重叠的区间彼此相邻
    sort(intervals.begin(), intervals.end(),
         [](const vector<int>& a, const vector<int>& b) { return a[0] < b[0]; });
    vector<vector<int>> ans;
    for (auto& cur : intervals) {
        if (!ans.empty() && cur[0] <= ans.back()[1]) {
            // 与最后一个区间重叠（或相接），合并：右端点取较大者
            ans.back()[1] = max(ans.back()[1], cur[1]);
        } else {
            // 不重叠，直接追加
            ans.push_back(cur);
        }
    }
    return ans;
}
