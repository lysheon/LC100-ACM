var nextPermutation = function(nums) {
  const n = nums.length;
  // 1. 从右往左找第一个下降点 i（i 右侧是递减后缀）
  let i = n - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  // 2. 在 i 右侧找最小的大于 nums[i] 的数，与之交换
  if (i >= 0) {
    let j = n - 1;
    while (nums[j] <= nums[i]) j--;
    const t = nums[i]; nums[i] = nums[j]; nums[j] = t;
  }
  // 3. 反转 i 右侧后缀（i == -1 时恰好整体反转，覆盖最大排列的情况）
  let lo = i + 1, hi = n - 1;
  while (lo < hi) {
    const t = nums[lo]; nums[lo] = nums[hi]; nums[hi] = t;
    lo++; hi--;
  }
};
