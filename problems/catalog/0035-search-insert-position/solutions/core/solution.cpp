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

int searchInsert(vector<int>& nums, int target) {
  int lo = 0;
  int hi = nums.size(); // 左闭右开区间 [lo, hi)
  while (lo < hi) {
    int mid = (lo + hi) / 2;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
