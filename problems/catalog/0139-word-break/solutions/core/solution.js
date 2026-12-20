var wordBreak = function(s, wordDict) {
  const dict = new Set(wordDict);
  const n = s.length;
  // dp[i] = s 的前 i 个字符能否由字典单词拼成
  const dp = new Array(n + 1).fill(false);
  dp[0] = true; // 空前缀视为可拆分
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && dict.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[n];
};
