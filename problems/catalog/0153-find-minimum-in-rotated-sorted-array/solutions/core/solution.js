var findMin = function(nums) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1; // 最小值在 mid 右边
    else hi = mid; // mid 本身可能就是最小值
  }
  return nums[lo];
};
