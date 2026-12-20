const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const [m, n] = lines[0].trim().split(/\s+/).map(Number);
  const matrix = [];
  for (let i = 0; i < m; i++) {
    matrix.push(lines[1 + i].trim().split(/\s+/).map(Number));
  }
  const target = Number(lines[1 + m]);

  // 把矩阵当成一维升序数组做二分
  let lo = 0;
  let hi = m * n - 1;
  let found = false;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = matrix[(mid / n) | 0][mid % n];
    if (v === target) {
      found = true;
      break;
    }
    if (v < target) lo = mid + 1;
    else hi = mid - 1;
  }
  console.log(found ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
