const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);
  const k = Number(lines[2]);

  // 三次反转法（原地）
  const kk = k % n;
  const reverse = function(l, r) {
    while (l < r) {
      const t = nums[l];
      nums[l] = nums[r];
      nums[r] = t;
      l++;
      r--;
    }
  };
  reverse(0, n - 1);
  reverse(0, kk - 1);
  reverse(kk, n - 1);

  console.log(nums.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
