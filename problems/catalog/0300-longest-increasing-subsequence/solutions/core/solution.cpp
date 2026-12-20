#include <vector>
#include <algorithm>
using namespace std;

int lengthOfLIS(vector<int>& nums) {
    // tails[k] = 长度为 k+1 的递增子序列的最小结尾值（tails 始终严格递增）
    vector<int> tails;
    for (int x : nums) {
        // 二分查找 tails 中第一个 >= x 的位置
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) {
            tails.push_back(x);  // x 比所有结尾都大，最长子序列延长
        } else {
            *it = x;  // 用更小的结尾替换，长度不变更优
        }
    }
    return (int)tails.size();
}
