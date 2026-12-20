const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);

  const res = [];
  const path = [];
  const used = new Array(n).fill(false);
  function backtrack() {
    if (path.length === n) {
      res.push(path.slice());
      return;
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      backtrack();
      path.pop();
      used[i] = false;
    }
  }
  backtrack();

  // 按字典序升序排序后逐行输出
  res.sort(function(a, b) {
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return 0;
  });
  for (const p of res) {
    console.log(p.join(' '));
  }
}

main(fs.readFileSync(0, 'utf8'));
