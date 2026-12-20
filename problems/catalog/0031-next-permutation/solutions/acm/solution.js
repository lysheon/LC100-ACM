const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);

  const n = nums.length;
  let i = n - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    let j = n - 1;
    while (nums[j] <= nums[i]) j--;
    const t = nums[i]; nums[i] = nums[j]; nums[j] = t;
  }
  let lo = i + 1, hi = n - 1;
  while (lo < hi) {
    const t = nums[lo]; nums[lo] = nums[hi]; nums[hi] = t;
    lo++; hi--;
  }
  console.log(nums.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
