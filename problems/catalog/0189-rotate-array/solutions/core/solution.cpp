#include <vector>
#include <utility>
using namespace std;

void rotate(vector<int>& nums, int k) {
  int n = (int)nums.size();
  k %= n; // k 可能大于 n，轮转 n 步等于没转
  // 三次反转：整体反转 -> 前 k 个反转 -> 后 n - k 个反转
  auto reverseRange = [&](int l, int r) {
    while (l < r) {
      swap(nums[l], nums[r]);
      l++;
      r--;
    }
  };
  reverseRange(0, n - 1);
  reverseRange(0, k - 1);
  reverseRange(k, n - 1);
}
