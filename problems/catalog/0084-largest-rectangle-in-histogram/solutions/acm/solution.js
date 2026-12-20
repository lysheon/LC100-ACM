const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const heights = lines[1].trim().split(/\s+/).map(Number);

  const h = [0, ...heights, 0]; // 两端补 0 作哨兵
  const stack = [0];
  let ans = 0;
  for (let i = 1; i < h.length; i++) {
    while (h[i] < h[stack[stack.length - 1]]) {
      const height = h[stack.pop()];
      ans = Math.max(ans, height * (i - stack[stack.length - 1] - 1));
    }
    stack.push(i);
  }
  console.log(ans);
}

main(fs.readFileSync(0, 'utf8'));
