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

int longestConsecutive(vector<int> nums) {
    unordered_set<int> s(nums.begin(), nums.end()); // 去重 + O(1) 存在性查询
    int best = 0;
    for (int x : s) {
        if (s.count(x - 1)) continue; // x 不是某段序列的起点，跳过
        int cur = x;
        while (s.count(cur + 1)) cur++; // 从起点一路扩展
        best = max(best, cur - x + 1);
    }
    return best;
}
