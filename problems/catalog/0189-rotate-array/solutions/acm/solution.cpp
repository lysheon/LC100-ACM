#include <iostream>
#include <vector>
#include <utility>
using namespace std;

int main() {
  int n, k;
  cin >> n;
  vector<int> nums(n);
  for (int i = 0; i < n; i++) cin >> nums[i];
  cin >> k;

  // 三次反转法（原地）
  k %= n;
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

  for (int i = 0; i < n; i++) {
    if (i) cout << ' ';
    cout << nums[i];
  }
  cout << "\n";
  return 0;
}
