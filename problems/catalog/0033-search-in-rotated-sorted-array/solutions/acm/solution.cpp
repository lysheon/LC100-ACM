#include <iostream>
#include <vector>
using namespace std;

int main() {
  int n;
  cin >> n;
  vector<int> nums(n);
  for (auto& v : nums) cin >> v;
  int target;
  cin >> target;

  // 一次二分：每步先判断哪一半有序，再看 target 是否落在有序半边
  int lo = 0;
  int hi = n - 1;
  int ans = -1;
  while (lo <= hi) {
    int mid = (lo + hi) / 2;
    if (nums[mid] == target) {
      ans = mid;
      break;
    }
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  cout << ans << '\n';
  return 0;
}
