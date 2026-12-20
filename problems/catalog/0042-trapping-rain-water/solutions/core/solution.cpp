#include <vector>
#include <algorithm>
using namespace std;

int trap(vector<int> height) {
    int left = 0, right = (int)height.size() - 1;
    int leftMax = 0, rightMax = 0;
    int water = 0;
    while (left < right) {
        leftMax = max(leftMax, height[left]);
        rightMax = max(rightMax, height[right]);
        if (leftMax < rightMax) {
            water += leftMax - height[left]; // 左侧较矮，接水量由 leftMax 决定
            left++;
        } else {
            water += rightMax - height[right]; // 对称地处理右端
            right--;
        }
    }
    return water;
}
