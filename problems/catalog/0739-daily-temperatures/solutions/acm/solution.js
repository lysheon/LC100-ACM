const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const temperatures = lines[1].trim().split(/\s+/).map(Number);

  const ans = new Array(n).fill(0);
  const stack = []; // 存下标，对应温度单调递减
  for (let i = 0; i < n; i++) {
    while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
      const j = stack.pop();
      ans[j] = i - j;
    }
    stack.push(i);
  }
  console.log(ans.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
