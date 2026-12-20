#include <vector>
using namespace std;

int majorityElement(vector<int>& nums) {
  int candidate = 0;
  int count = 0;
  for (int x : nums) {
    if (count == 0) candidate = x; // 前一位候选人已被抵消完，换人
    count += (x == candidate) ? 1 : -1;
  }
  return candidate;
}
