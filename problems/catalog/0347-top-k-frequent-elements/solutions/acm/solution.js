const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);
  const k = Number(lines[2]);

  const cnt = new Map(); // 元素 -> 出现次数
  for (const x of nums) {
    cnt.set(x, (cnt.get(x) || 0) + 1);
  }
  // 输出约定：按频率降序，频率相同时按元素值升序
  const items = [...cnt.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  console.log(items.slice(0, k).map((e) => e[0]).join(' '));
}

main(fs.readFileSync(0, 'utf8'));
