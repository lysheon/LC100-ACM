var largestRectangleArea = function(heights) {
  const h = [0, ...heights, 0]; // 两端补 0 作哨兵
  const stack = [0]; // 存下标，对应高度从栈底到栈顶单调递增
  let ans = 0;
  for (let i = 1; i < h.length; i++) {
    while (h[i] < h[stack[stack.length - 1]]) {
      const height = h[stack.pop()];
      // 弹出后的新栈顶是左边第一个更矮柱，i 是右边第一个更矮柱
      ans = Math.max(ans, height * (i - stack[stack.length - 1] - 1));
    }
    stack.push(i);
  }
  return ans;
};
