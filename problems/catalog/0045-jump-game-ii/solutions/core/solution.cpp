#include <vector>
#include <algorithm>
using namespace std;

int jump(vector<int> nums) {
    int jumps = 0;
    int end = 0;      // 当前跳跃次数下能到达的边界
    int farthest = 0; // 下一跳能到达的最远下标
    for (int i = 0; i < (int)nums.size() - 1; i++) {
        farthest = max(farthest, i + nums[i]);
        if (i == end) { // 走到当前边界，必须再跳一次
            jumps++;
            end = farthest;
        }
    }
    return jumps;
}
