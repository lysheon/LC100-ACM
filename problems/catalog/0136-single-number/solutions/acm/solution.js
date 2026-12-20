const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);

  let ans = 0;
  for (const x of nums) {
    ans ^= x;
  }
  console.log(ans);
}

main(fs.readFileSync(0, 'utf8'));
