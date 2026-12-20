#include <vector>
#include <algorithm>
using namespace std;

int maxSubArray(vector<int> nums) {
    int best = nums[0]; // 全局最大和
    int cur = nums[0];  // 以当前元素结尾的最大子数组和
    for (int i = 1; i < (int)nums.size(); i++) {
        cur = max(nums[i], cur + nums[i]); // 接着累加 or 重新起头
        best = max(best, cur);
    }
    return best;
}
