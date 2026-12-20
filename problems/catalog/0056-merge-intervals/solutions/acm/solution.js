const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const intervals = [];
  for (let i = 1; i <= n; i++) {
    intervals.push(lines[i].trim().split(/\s+/).map(Number));
  }

  // 按左端点排序后扫描合并
  intervals.sort((a, b) => a[0] - b[0]);
  const ans = [];
  for (const cur of intervals) {
    const last = ans[ans.length - 1];
    if (last && cur[0] <= last[1]) {
      last[1] = Math.max(last[1], cur[1]);
    } else {
      ans.push([cur[0], cur[1]]);
    }
  }

  for (const pair of ans) {
    console.log(pair[0], pair[1]);
  }
}

main(fs.readFileSync(0, 'utf8'));
