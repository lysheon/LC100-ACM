var maxProduct = function(nums) {
  let ans = nums[0];
  let maxEnd = nums[0]; // 以当前元素结尾的子数组的最大乘积
  let minEnd = nums[0]; // 以当前元素结尾的子数组的最小乘积
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    if (x < 0) {
      // 乘以负数后大小关系反转，先交换再统一更新
      const t = maxEnd;
      maxEnd = minEnd;
      minEnd = t;
    }
    maxEnd = Math.max(x, maxEnd * x); // 接上旧子数组，或从 x 重新开始
    minEnd = Math.min(x, minEnd * x);
    ans = Math.max(ans, maxEnd);
  }
  return ans;
};
