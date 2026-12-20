var productExceptSelf = function(nums) {
  const n = nums.length;
  const ans = new Array(n);
  // 第一遍：ans[i] = i 左侧所有元素的乘积
  let left = 1;
  for (let i = 0; i < n; i++) {
    ans[i] = left;
    left *= nums[i];
  }
  // 第二遍：从右往左，给 ans[i] 乘上 i 右侧所有元素的乘积
  let right = 1;
  for (let i = n - 1; i >= 0; i--) {
    ans[i] *= right;
    right *= nums[i];
  }
  return ans;
};
