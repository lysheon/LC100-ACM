#include <vector>
using namespace std;

void moveZeroes(vector<int>& nums) {
    int slow = 0;  // 下一个非零元素应放的位置
    for (int fast = 0; fast < (int)nums.size(); fast++) {
        if (nums[fast] != 0) {
            int tmp = nums[slow];
            nums[slow] = nums[fast];
            nums[fast] = tmp;
            slow++;
        }
    }
}
