const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);

  // 前后缀乘积：先存左侧乘积，再从右往左乘上右侧乘积
  const ans = new Array(n);
  let left = 1;
  for (let i = 0; i < n; i++) {
    ans[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) {
    ans[i] *= right;
    right *= nums[i];
  }

  console.log(ans.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
