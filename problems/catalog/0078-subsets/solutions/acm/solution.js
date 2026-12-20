const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const nums = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  nums.sort((a, b) => a - b);

  const out = [];
  const path = [];
  const dfs = (i) => {
    if (i === nums.length) {
      out.push(path.join(' ')); // 空集对应空串
      return;
    }
    dfs(i + 1);
    path.push(nums[i]);
    dfs(i + 1);
    path.pop();
  };
  dfs(0);

  out.sort(); // 各行按字符串字典序排序
  for (const line of out) {
    console.log(line);
  }
}

main(fs.readFileSync(0, 'utf8'));
