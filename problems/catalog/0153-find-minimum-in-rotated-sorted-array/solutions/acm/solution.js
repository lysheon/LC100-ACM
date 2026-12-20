const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);

  // 二分：nums[mid] 与右端点比较，逐步缩小最小值所在区间
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  console.log(nums[lo]);
}

main(fs.readFileSync(0, 'utf8'));
