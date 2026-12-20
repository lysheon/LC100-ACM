const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);

  // 原地哈希：把值 x 交换到下标 x - 1 上
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const j = nums[i] - 1;
      const t = nums[i];
      nums[i] = nums[j];
      nums[j] = t;
    }
  }

  let ans = n + 1;
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) {
      ans = i + 1;
      break;
    }
  }
  console.log(ans);
}

main(fs.readFileSync(0, 'utf8'));
