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
#include <utility>
using namespace std;

int main() {
  int n;
  cin >> n;
  vector<int> nums(n);
  for (int i = 0; i < n; i++) cin >> nums[i];
  int k;
  cin >> k;

  unordered_map<int, int> cnt; // 元素 -> 出现次数
  for (int x : nums) cnt[x]++;
  // 输出约定：按频率降序，频率相同时按元素值升序
  vector<pair<int, int>> items(cnt.begin(), cnt.end());
  sort(items.begin(), items.end(), [](const pair<int, int>& a, const pair<int, int>& b) {
    return a.second != b.second ? a.second > b.second : a.first < b.first;
  });
  for (int i = 0; i < k; i++) {
    if (i) cout << ' ';
    cout << items[i].first;
  }
  cout << '\n';
  return 0;
}
