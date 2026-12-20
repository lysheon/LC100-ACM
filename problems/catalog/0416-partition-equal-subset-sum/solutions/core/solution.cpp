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

bool canPartition(vector<int>& nums) {
  int sum = accumulate(nums.begin(), nums.end(), 0);
  if (sum % 2 == 1) return false; // 和为奇数不可能等分
  int target = sum / 2;

  // 01 背包：dp[j] 表示能否凑出和 j
  vector<bool> dp(target + 1, false);
  dp[0] = true; // 空子集凑出 0
  for (int x : nums) {
    // 倒序更新，保证每个数字只使用一次
    for (int j = target; j >= x; j--) {
      if (dp[j - x]) dp[j] = true;
    }
  }
  return dp[target];
}
