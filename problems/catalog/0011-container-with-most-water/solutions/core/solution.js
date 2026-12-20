var maxArea = function(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;
  while (left < right) {
    const h = Math.min(height[left], height[right]);
    const area = h * (right - left);
    if (area > best) best = area;
    // 移动较短的那条线，才可能找到更高的容器
    if (height[left] < height[right]) left++;
    else right--;
  }
  return best;
};
