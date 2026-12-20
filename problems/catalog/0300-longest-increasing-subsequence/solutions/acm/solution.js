const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);

  // tails[k] = 长度为 k+1 的递增子序列的最小结尾值
  const tails = [];
  for (const x of nums) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
  }
  console.log(tails.length);
}

main(fs.readFileSync(0, 'utf8'));
