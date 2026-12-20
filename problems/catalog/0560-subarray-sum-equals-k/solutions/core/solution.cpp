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

int subarraySum(vector<int>& nums, int k) {
  unordered_map<int, int> count;
  count[0] = 1; // 空前缀和为 0 出现过一次
  int pre = 0, ans = 0;
  for (int x : nums) {
    pre += x;
    ans += count[pre - k]; // 先查
    count[pre]++;          // 后存
  }
  return ans;
}
