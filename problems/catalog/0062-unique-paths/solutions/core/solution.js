var uniquePaths = function(m, n) {
  const dp = new Array(n).fill(1); // dp[j]：到达当前行第 j 列的路径数，初始为第一行
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      dp[j] += dp[j - 1]; // f(i, j) = f(i-1, j) + f(i, j-1)
    }
  }
  return dp[n - 1];
};
