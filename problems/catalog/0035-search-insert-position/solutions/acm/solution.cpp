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

  // 二分找第一个 >= target 的位置
  int lo = 0;
  int hi = n;
  while (lo < hi) {
    int mid = (lo + hi) / 2;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  cout << lo << '\n';
  return 0;
}
