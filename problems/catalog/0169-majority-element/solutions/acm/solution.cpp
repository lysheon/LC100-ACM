#include <iostream>
#include <vector>
using namespace std;

int main() {
  int n;
  cin >> n;
  vector<int> nums(n);
  for (int i = 0; i < n; i++) cin >> nums[i];

  // Boyer-Moore 投票法
  int candidate = 0;
  int count = 0;
  for (int x : nums) {
    if (count == 0) candidate = x;
    count += (x == candidate) ? 1 : -1;
  }
  cout << candidate << "\n";
  return 0;
}
