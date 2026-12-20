#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
  int n;
  cin >> n;
  vector<int> nums(n);
  for (int i = 0; i < n; i++) cin >> nums[i];

  int ans = nums[0];
  int maxEnd = nums[0]; // 以当前元素结尾的子数组的最大乘积
  int minEnd = nums[0]; // 以当前元素结尾的子数组的最小乘积
  for (int i = 1; i < n; i++) {
    int x = nums[i];
    if (x < 0) {
      // 乘以负数后大小关系反转，先交换再统一更新
      swap(maxEnd, minEnd);
    }
    maxEnd = max(x, maxEnd * x); // 接上旧子数组，或从 x 重新开始
    minEnd = min(x, minEnd * x);
    ans = max(ans, maxEnd);
  }
  cout << ans << "\n";
  return 0;
}
