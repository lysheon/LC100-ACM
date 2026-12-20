var searchRange = function(nums, target) {
  // 第一次二分：找第一个 >= target 的位置（左边界）
  let lo = 0;
  let hi = nums.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  const left = lo;
  if (left === nums.length || nums[left] !== target) return [-1, -1];
  // 第二次二分：找第一个 > target 的位置，减一即右边界
  lo = left;
  hi = nums.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] <= target) lo = mid + 1;
    else hi = mid;
  }
  return [left, lo - 1];
};
