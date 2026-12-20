const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const nums = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];

  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;
    let cur = x;
    while (set.has(cur + 1)) cur++;
    best = Math.max(best, cur - x + 1);
  }
  console.log(best);
}

main(fs.readFileSync(0, 'utf8'));
