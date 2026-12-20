const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];

  let farthest = 0;
  let ok = true;
  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) {
      ok = false;
      break;
    }
    farthest = Math.max(farthest, i + nums[i]);
  }

  console.log(ok ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
