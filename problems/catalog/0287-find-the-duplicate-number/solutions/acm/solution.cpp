#include <iostream>
#include <vector>
using namespace std;

int main() {
    int m;
    cin >> m;
    vector<int> nums(m);
    for (int i = 0; i < m; i++) cin >> nums[i];

    // Floyd 快慢指针：把下标看成节点、nums[i] 看成 next 指针，重复数即环入口
    int slow = nums[0], fast = nums[0];
    // 第一阶段：快慢指针在环内相遇
    do {
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    // 第二阶段：同速前进，再次相遇即环入口
    slow = nums[0];
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[fast];
    }
    cout << slow << endl;
    return 0;
}
