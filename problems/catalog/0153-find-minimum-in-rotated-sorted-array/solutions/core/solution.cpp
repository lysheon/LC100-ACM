#include <vector>
using namespace std;

int findMin(vector<int>& nums) {
  int lo = 0;
  int hi = (int)nums.size() - 1;
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] > nums[hi]) lo = mid + 1; // 最小值在 mid 右边
    else hi = mid; // mid 本身可能就是最小值
  }
  return nums[lo];
}
