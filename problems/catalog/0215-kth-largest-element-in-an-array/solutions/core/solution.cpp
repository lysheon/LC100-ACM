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

int findKthLargest(vector<int> nums, int k) {
    // 第 k 大 = 升序排序后下标为 n - k 的元素
    int target = (int)nums.size() - k;
    int lo = 0, hi = (int)nums.size() - 1;
    while (true) {
        // Lomuto 分区：中间元素作 pivot 换到末尾
        int mid = (lo + hi) / 2;
        swap(nums[mid], nums[hi]);
        int pivot = nums[hi];
        int i = lo; // i 左侧都是小于 pivot 的元素
        for (int j = lo; j < hi; j++) {
            if (nums[j] < pivot) {
                swap(nums[i], nums[j]);
                i++;
            }
        }
        swap(nums[i], nums[hi]);
        int p = i; // pivot 的最终位置
        if (p == target) return nums[p];
        if (p < target) lo = p + 1;
        else hi = p - 1;
    }
}
