const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const nums = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const target = Number(lines[2]);

  // 第一次二分：找第一个 >= target 的位置（左边界）
  let lo = 0;
  let hi = nums.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  const left = lo;
  if (left === nums.length || nums[left] !== target) {
    console.log(-1, -1);
  } else {
    // 第二次二分：找第一个 > target 的位置，减一即右边界
    lo = left;
    hi = nums.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] <= target) lo = mid + 1;
      else hi = mid;
    }
    console.log(left, lo - 1);
  }
}

main(fs.readFileSync(0, 'utf8'));
