var longestCommonSubsequence = function(text1, text2) {
  const m = text1.length, n = text2.length;
  // dp[i][j]：text1 前 i 个字符与 text2 前 j 个字符的最长公共子序列长度
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1; // 末位相同，接在子问题答案后面
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); // 舍弃一侧末位取较优
      }
    }
  }
  return dp[m][n];
};
