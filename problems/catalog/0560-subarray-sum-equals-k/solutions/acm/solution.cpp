#include <iostream>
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

int main() {
  int n;
  cin >> n;
  vector<int> nums(n);
  for (int i = 0; i < n; i++) cin >> nums[i];
  int k;
  cin >> k;

  unordered_map<int, int> count;
  count[0] = 1;
  int pre = 0, ans = 0;
  for (int x : nums) {
    pre += x;
    ans += count[pre - k];
    count[pre]++;
  }
  cout << ans << '\n';
  return 0;
}
