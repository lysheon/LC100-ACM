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

vector<int> searchRange(vector<int>& nums, int target) {
  int n = nums.size();
  // 第一次二分：找第一个 >= target 的位置（左边界）
  int lo = 0;
  int hi = n;
  while (lo < hi) {
    int mid = (lo + hi) / 2;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  int left = lo;
  if (left == n || nums[left] != target) return {-1, -1};
  // 第二次二分：找第一个 > target 的位置，减一即右边界
  lo = left;
  hi = n;
  while (lo < hi) {
    int mid = (lo + hi) / 2;
    if (nums[mid] <= target) lo = mid + 1;
    else hi = mid;
  }
  return {left, lo - 1};
}
