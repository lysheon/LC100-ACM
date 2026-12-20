var firstMissingPositive = function(nums) {
  const n = nums.length;
  // 原地哈希：把值 x 交换到下标 x - 1 上（只处理 1..n 范围内的值）
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const j = nums[i] - 1;
      const t = nums[i];
      nums[i] = nums[j];
      nums[j] = t;
    }
  }
  // 第一个「位置与值不匹配」的下标 i，答案就是 i + 1
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) return i + 1;
  }
  return n + 1;
};
