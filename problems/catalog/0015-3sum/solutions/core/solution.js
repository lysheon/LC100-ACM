var threeSum = function(nums) {
  nums.sort((a, b) => a - b);
  const ans = [];
  const n = nums.length;
  for (let i = 0; i < n - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue; // 跳过重复的第一个数
    if (nums[i] > 0) break; // 排序后最小数已大于 0，后面不可能凑出 0
    let left = i + 1;
    let right = n - 1;
    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];
      if (sum === 0) {
        ans.push([nums[i], nums[left], nums[right]]);
        while (left < right && nums[left] === nums[left + 1]) left++; // 跳过重复的 left
        while (left < right && nums[right] === nums[right - 1]) right--; // 跳过重复的 right
        left++;
        right--;
      } else if (sum < 0) {
        left++;
      } else {
        right--;
      }
    }
  }
  return ans;
};
