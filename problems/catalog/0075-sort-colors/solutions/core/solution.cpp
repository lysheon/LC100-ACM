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

void sortColors(vector<int>& nums) {
    int lo = 0, i = 0, hi = (int)nums.size() - 1;
    // 不变量：[0, lo) 全 0，[lo, i) 全 1，(hi, n-1] 全 2
    while (i <= hi) {
        if (nums[i] == 0) {
            swap(nums[lo], nums[i]);
            lo++; i++; // 换过来的一定是已处理区域，可以放心前进
        } else if (nums[i] == 2) {
            swap(nums[hi], nums[i]);
            hi--; // 换过来的元素还没看过，i 不能动
        } else {
            i++;
        }
    }
}
