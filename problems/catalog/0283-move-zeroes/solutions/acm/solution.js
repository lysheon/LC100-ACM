const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const nums = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];

  let slow = 0;
  for (let fast = 0; fast < nums.length; fast++) {
    if (nums[fast] !== 0) {
      const tmp = nums[slow];
      nums[slow] = nums[fast];
      nums[fast] = tmp;
      slow++;
    }
  }
  console.log(nums.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
