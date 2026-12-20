const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);
  const k = Number(lines[2]);

  const count = new Map();
  count.set(0, 1);
  let pre = 0, ans = 0;
  for (const x of nums) {
    pre += x;
    if (count.has(pre - k)) ans += count.get(pre - k);
    count.set(pre, (count.get(pre) || 0) + 1);
  }
  console.log(ans);
}

main(fs.readFileSync(0, 'utf8'));
