const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const nums = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];

  nums.sort((a, b) => a - b);
  const ans = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    if (nums[i] > 0) break;
    let left = i + 1;
    let right = nums.length - 1;
    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];
      if (sum === 0) {
        ans.push([nums[i], nums[left], nums[right]]);
        while (left < right && nums[left] === nums[left + 1]) left++;
        while (left < right && nums[right] === nums[right - 1]) right--;
        left++;
        right--;
      } else if (sum < 0) {
        left++;
      } else {
        right--;
      }
    }
  }

  // 按字典序升序输出（排序 + 双指针的结果天然有序，这里再显式排一次保险）；无解时循环不执行、无输出
  ans.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  for (const t of ans) {
    console.log(t[0], t[1], t[2]);
  }
}

main(fs.readFileSync(0, 'utf8'));
