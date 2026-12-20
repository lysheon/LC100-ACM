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

int rob(vector<int>& nums) {
    int prev2 = 0; // dp[i-2]：到上上间房屋为止的最高金额
    int prev1 = 0; // dp[i-1]：到上一间房屋为止的最高金额
    for (int x : nums) {
        int cur = max(prev1, prev2 + x); // 不偷取前者，偷取后者
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
