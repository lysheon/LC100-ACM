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

vector<int> topKFrequent(vector<int>& nums, int k) {
  unordered_map<int, int> cnt; // 元素 -> 出现次数
  for (int x : nums) cnt[x]++;
  // 桶排序：buckets[f] 存放所有出现 f 次的元素
  vector<vector<int>> buckets(nums.size() + 1);
  for (const auto& [num, c] : cnt) buckets[c].push_back(num);
  vector<int> ans;
  for (int f = (int)buckets.size() - 1; f >= 0 && (int)ans.size() < k; f--) {
    for (int num : buckets[f]) {
      ans.push_back(num);
      if ((int)ans.size() == k) break;
    }
  }
  return ans;
}
