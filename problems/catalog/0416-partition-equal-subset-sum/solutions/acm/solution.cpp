#include <iostream>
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

int main() {
  int n;
  cin >> n;
  vector<int> nums(n);
  for (int i = 0; i < n; i++) cin >> nums[i];

  int sum = accumulate(nums.begin(), nums.end(), 0);
  bool ok = false;
  if (sum % 2 == 0) {
    int target = sum / 2;
    vector<bool> dp(target + 1, false);
    dp[0] = true;
    for (int x : nums) {
      for (int j = target; j >= x; j--) {
        if (dp[j - x]) dp[j] = true;
      }
    }
    ok = dp[target];
  }
  cout << (ok ? "true" : "false") << '\n';
  return 0;
}
