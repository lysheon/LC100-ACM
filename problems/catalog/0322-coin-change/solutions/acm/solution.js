const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const coins = lines[1].trim().split(/\s+/).map(Number);
  const amount = Number(lines[2]);

  // dp[i] = 凑出金额 i 所需的最少硬币数，amount + 1 作为「不可达」哨兵
  const INF = amount + 1;
  const dp = new Array(amount + 1).fill(INF);
  dp[0] = 0;
  for (let i = 1; i <= amount; i++) {
    for (const c of coins) {
      if (c <= i) dp[i] = Math.min(dp[i], dp[i - c] + 1);
    }
  }
  console.log(dp[amount] > amount ? -1 : dp[amount]);
}

main(fs.readFileSync(0, 'utf8'));
