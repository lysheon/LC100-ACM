const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);

  let best = nums[0];
  let cur = nums[0];
  for (let i = 1; i < n; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  console.log(best);
}

main(fs.readFileSync(0, 'utf8'));
