var minDistance = function(word1, word2) {
  const m = word1.length, n = word2.length;
  // dp[i][j]：word1 前 i 个字符转换成 word2 前 j 个字符的最少操作数
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i; // word2 为空：只能全删
  for (let j = 0; j <= n; j++) dp[0][j] = j; // word1 为空：只能全插入
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (word1[i - 1] === word2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]; // 末位相同，不产生操作
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j],     // 删除 word1[i-1]
          dp[i][j - 1],     // 在 word1 末尾插入 word2[j-1]
          dp[i - 1][j - 1]  // 把 word1[i-1] 替换为 word2[j-1]
        ) + 1;
      }
    }
  }
  return dp[m][n];
};
