#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
  int n;
  cin >> n;
  vector<int> nums(n);
  for (auto& v : nums) cin >> v;

  // 1. 从右往左找第一个下降点 i（i 右侧是递减后缀）
  int i = n - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  // 2. 在 i 右侧找最小的大于 nums[i] 的数，与之交换
  if (i >= 0) {
    int j = n - 1;
    while (nums[j] <= nums[i]) j--;
    swap(nums[i], nums[j]);
  }
  // 3. 反转 i 右侧后缀
  reverse(nums.begin() + i + 1, nums.end());

  for (int k = 0; k < n; k++) {
    if (k) cout << ' ';
    cout << nums[k];
  }
  cout << '\n';
  return 0;
}
