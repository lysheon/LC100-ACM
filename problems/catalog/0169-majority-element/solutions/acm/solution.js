const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);

  let candidate = 0, count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += (x === candidate) ? 1 : -1;
  }
  console.log(candidate);
}

main(fs.readFileSync(0, 'utf8'));
