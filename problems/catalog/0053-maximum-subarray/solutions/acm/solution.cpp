#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];

    int best = nums[0]; // 全局最大和
    int cur = nums[0];  // 以当前元素结尾的最大子数组和
    for (int i = 1; i < n; i++) {
        cur = max(nums[i], cur + nums[i]); // 接着累加 or 重新起头
        best = max(best, cur);
    }
    cout << best << '\n';
    return 0;
}
