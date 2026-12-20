const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];

  let jumps = 0;
  let end = 0;
  let farthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === end) {
      jumps++;
      end = farthest;
    }
  }

  console.log(jumps);
}

main(fs.readFileSync(0, 'utf8'));
