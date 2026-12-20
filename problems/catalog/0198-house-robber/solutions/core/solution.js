var rob = function(nums) {
  let prev2 = 0; // dp[i-2]：到上上届房屋为止的最高金额
  let prev1 = 0; // dp[i-1]：到上一间房屋为止的最高金额
  for (const x of nums) {
    const cur = Math.max(prev1, prev2 + x); // 不偷取前者，偷取后者
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
};
