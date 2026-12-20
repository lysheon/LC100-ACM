const fs = require('node:fs');

function main(input) {
  const [m, n] = input.trim().split(/\s+/).map(Number);

  const dp = new Array(n).fill(1);
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      dp[j] += dp[j - 1];
    }
  }
  console.log(dp[n - 1]);
}

main(fs.readFileSync(0, 'utf8'));
