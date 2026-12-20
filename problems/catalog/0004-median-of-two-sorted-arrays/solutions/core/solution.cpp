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

double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
    // 保证 nums1 是较短的数组，在它上面二分
    if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);
    int m = nums1.size(), n = nums2.size();
    int half = (m + n + 1) / 2; // 合并后左半部分的元素个数
    int lo = 0, hi = m;
    while (lo <= hi) {
        int i = (lo + hi) / 2; // nums1 左半取 i 个
        int j = half - i; // nums2 左半取 j 个
        double l1 = i == 0 ? -1e18 : nums1[i - 1]; // 边界用哨兵值
        double r1 = i == m ? 1e18 : nums1[i];
        double l2 = j == 0 ? -1e18 : nums2[j - 1];
        double r2 = j == n ? 1e18 : nums2[j];
        if (l1 <= r2 && l2 <= r1) {
            // 合法划分：左半最大值 <= 右半最小值
            if ((m + n) % 2 == 1) return max(l1, l2);
            return (max(l1, l2) + min(r1, r2)) / 2;
        }
        if (l1 > r2) hi = i - 1; // nums1 左半取多了
        else lo = i + 1;
    }
    return 0.0;
}
