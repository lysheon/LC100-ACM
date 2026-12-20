var numSquares = function(n) {
  // dp[i] = 和为 i 的完全平方数的最少数量
  const dp = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    let best = Infinity;
    for (let j = 1; j * j <= i; j++) {
      best = Math.min(best, dp[i - j * j]);
    }
    dp[i] = best + 1;
  }
  return dp[n];
};
