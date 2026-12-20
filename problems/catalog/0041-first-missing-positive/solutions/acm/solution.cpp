#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];

    // 原地哈希：把值 x 交换到下标 x - 1 上
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int j = nums[i] - 1;
            swap(nums[i], nums[j]);
        }
    }

    int ans = n + 1;
    for (int i = 0; i < n; i++) {
        if (nums[i] != i + 1) {
            ans = i + 1;
            break;
        }
    }
    cout << ans << '\n';
    return 0;
}
