var searchInsert = function(nums, target) {
  let lo = 0;
  let hi = nums.length; // 左闭右开区间 [lo, hi)
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
};
