const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);
  const target = Number(lines[2]);

  // 一次二分：每步先判断哪一半有序，再看 target 是否落在有序半边
  let lo = 0;
  let hi = nums.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) {
      ans = mid;
      break;
    }
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  console.log(ans);
}

main(fs.readFileSync(0, 'utf8'));
