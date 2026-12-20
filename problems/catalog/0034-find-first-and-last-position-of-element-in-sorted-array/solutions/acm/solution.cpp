#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

int main() {
  string line;
  getline(cin, line); // 第一行：n
  getline(cin, line); // 第二行：n 个整数（n = 0 时为空行）
  istringstream iss(line);
  vector<int> nums;
  for (int v; iss >> v;) nums.push_back(v);
  int target;
  cin >> target;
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
  if (left == n || nums[left] != target) {
    cout << -1 << ' ' << -1 << '\n';
  } else {
    // 第二次二分：找第一个 > target 的位置，减一即右边界
    lo = left;
    hi = n;
    while (lo < hi) {
      int mid = (lo + hi) / 2;
      if (nums[mid] <= target) lo = mid + 1;
      else hi = mid;
    }
    cout << left << ' ' << lo - 1 << '\n';
  }
  return 0;
}
