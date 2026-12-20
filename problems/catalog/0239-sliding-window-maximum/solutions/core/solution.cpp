#include <vector>
#include <deque>
using namespace std;

vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    deque<int> dq;   // 双端队列：存下标，对应值从队首到队尾单调递减
    vector<int> ans;
    for (int i = 0; i < (int)nums.size(); i++) {
        // 队尾所有比 nums[i] 小的元素都不可能再成为最大值，弹出
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        // 队首下标滑出窗口 [i-k+1, i] 时出队
        if (dq.front() <= i - k) dq.pop_front();
        // 窗口形成后，队首就是当前窗口最大值
        if (i >= k - 1) ans.push_back(nums[dq.front()]);
    }
    return ans;
}
