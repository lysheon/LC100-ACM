const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);

  let sum = 0;
  for (const x of nums) sum += x;

  let ok = false;
  if (sum % 2 === 0) {
    const target = sum / 2;
    const dp = new Array(target + 1).fill(false);
    dp[0] = true;
    for (const x of nums) {
      for (let j = target; j >= x; j--) {
        if (dp[j - x]) dp[j] = true;
      }
    }
    ok = dp[target];
  }
  console.log(ok ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
