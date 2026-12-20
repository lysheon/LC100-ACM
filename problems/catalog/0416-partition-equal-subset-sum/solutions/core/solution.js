var canPartition = function(nums) {
  let sum = 0;
  for (const x of nums) sum += x;
  if (sum % 2 === 1) return false; // 和为奇数不可能等分
  const target = sum / 2;

  // 01 背包：dp[j] 表示能否凑出和 j
  const dp = new Array(target + 1).fill(false);
  dp[0] = true; // 空子集凑出 0
  for (const x of nums) {
    // 倒序更新，保证每个数字只使用一次
    for (let j = target; j >= x; j--) {
      if (dp[j - x]) dp[j] = true;
    }
  }
  return dp[target];
};
