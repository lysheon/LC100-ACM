const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);

  let ans = nums[0];
  let maxEnd = nums[0];
  let minEnd = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    if (x < 0) {
      const t = maxEnd;
      maxEnd = minEnd;
      minEnd = t;
    }
    maxEnd = Math.max(x, maxEnd * x);
    minEnd = Math.min(x, minEnd * x);
    ans = Math.max(ans, maxEnd);
  }
  console.log(ans);
}

main(fs.readFileSync(0, 'utf8'));
