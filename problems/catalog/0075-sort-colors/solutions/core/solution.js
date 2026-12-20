var sortColors = function(nums) {
  let lo = 0, i = 0, hi = nums.length - 1;
  // 不变量：[0, lo) 全 0，[lo, i) 全 1，(hi, n-1] 全 2
  while (i <= hi) {
    if (nums[i] === 0) {
      const t = nums[lo]; nums[lo] = nums[i]; nums[i] = t;
      lo++; i++; // 换过来的一定是已处理区域，可以放心前进
    } else if (nums[i] === 2) {
      const t = nums[hi]; nums[hi] = nums[i]; nums[i] = t;
      hi--; // 换过来的元素还没看过，i 不能动
    } else {
      i++;
    }
  }
};
