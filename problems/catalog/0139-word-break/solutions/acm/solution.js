const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const s = lines[0];
  const wordDict = lines[2].trim().split(/\s+/);

  const dict = new Set(wordDict);
  const n = s.length;
  // dp[i] = s 的前 i 个字符能否由字典单词拼成
  const dp = new Array(n + 1).fill(false);
  dp[0] = true;
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && dict.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  console.log(dp[n] ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
