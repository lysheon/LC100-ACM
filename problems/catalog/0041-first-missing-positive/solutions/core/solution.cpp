#include <vector>
#include <algorithm>
using namespace std;

int firstMissingPositive(vector<int> nums) {
    int n = nums.size();
    // 原地哈希：把值 x 交换到下标 x - 1 上（只处理 1..n 范围内的值）
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int j = nums[i] - 1;
            swap(nums[i], nums[j]);
        }
    }
    // 第一个「位置与值不匹配」的下标 i，答案就是 i + 1
    for (int i = 0; i < n; i++) {
        if (nums[i] != i + 1) return i + 1;
    }
    return n + 1;
}
