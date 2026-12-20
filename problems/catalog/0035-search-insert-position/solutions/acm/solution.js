const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);
  const target = Number(lines[2]);

  // 二分找第一个 >= target 的位置
  let lo = 0;
  let hi = nums.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  console.log(lo);
}

main(fs.readFileSync(0, 'utf8'));
