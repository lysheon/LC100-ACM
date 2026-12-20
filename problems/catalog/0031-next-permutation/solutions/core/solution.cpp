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

void nextPermutation(vector<int>& nums) {
  int n = nums.size();
  // 1. 从右往左找第一个下降点 i（i 右侧是递减后缀）
  int i = n - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  // 2. 在 i 右侧找最小的大于 nums[i] 的数，与之交换
  if (i >= 0) {
    int j = n - 1;
    while (nums[j] <= nums[i]) j--;
    swap(nums[i], nums[j]);
  }
  // 3. 反转 i 右侧后缀（i == -1 时恰好整体反转，覆盖最大排列的情况）
  reverse(nums.begin() + i + 1, nums.end());
}
