const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);

  let lo = 0, i = 0, hi = nums.length - 1;
  while (i <= hi) {
    if (nums[i] === 0) {
      const t = nums[lo]; nums[lo] = nums[i]; nums[i] = t;
      lo++; i++;
    } else if (nums[i] === 2) {
      const t = nums[hi]; nums[hi] = nums[i]; nums[i] = t;
      hi--;
    } else {
      i++;
    }
  }
  console.log(nums.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
