var trap = function(height) {
  let left = 0, right = height.length - 1;
  let leftMax = 0, rightMax = 0;
  let water = 0;
  while (left < right) {
    leftMax = Math.max(leftMax, height[left]);
    rightMax = Math.max(rightMax, height[right]);
    if (leftMax < rightMax) {
      water += leftMax - height[left]; // 左侧较矮，接水量由 leftMax 决定
      left++;
    } else {
      water += rightMax - height[right]; // 对称地处理右端
      right--;
    }
  }
  return water;
};
