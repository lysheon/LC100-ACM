const fs = require('node:fs');

function main(input) {
  // 不要对整个 input 用 trim()
  const lines = input.split('\n');
  const text1 = lines[0];
  const text2 = lines.length > 1 ? lines[1] : '';

  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  console.log(dp[m][n]);
}

main(fs.readFileSync(0, 'utf8'));
