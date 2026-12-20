const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const candidates = lines[1].trim().split(/\s+/).map(Number);
  const target = Number(lines[2]);
  candidates.sort((a, b) => a - b);

  const out = [];
  const path = [];
  const dfs = (start, remain) => {
    if (remain === 0) {
      out.push(path.join(' '));
      return;
    }
    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > remain) break;
      path.push(candidates[i]);
      dfs(i, remain - candidates[i]);
      path.pop();
    }
  };
  dfs(0, target);

  out.sort(); // 各行按字符串字典序排序
  for (const line of out) {
    console.log(line);
  }
}

main(fs.readFileSync(0, 'utf8'));
