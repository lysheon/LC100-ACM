const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);
  const k = Number(lines[2]);

  const dq = []; // 双端队列：存下标，对应值从队首到队尾单调递减
  let head = 0;  // 队首指针，用下标前移代替 shift，保证 O(1) 出队
  const ans = [];
  for (let i = 0; i < nums.length; i++) {
    // 队尾所有比 nums[i] 小的元素都不可能再成为最大值，弹出
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    // 队首下标滑出窗口 [i-k+1, i] 时出队
    if (dq[head] <= i - k) head++;
    // 窗口形成后，队首就是当前窗口最大值
    if (i >= k - 1) ans.push(nums[dq[head]]);
  }
  console.log(ans.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
