const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const matrix = [];
  for (let i = 1; i <= n; i++) {
    matrix.push(lines[i].trim().split(/\s+/).map(Number));
  }

  // 水平翻转（上下翻转）
  for (let i = 0; i < Math.floor(n / 2); i++) {
    const tmp = matrix[i];
    matrix[i] = matrix[n - 1 - i];
    matrix[n - 1 - i] = tmp;
  }
  // 主对角线翻转（转置）
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const t = matrix[i][j];
      matrix[i][j] = matrix[j][i];
      matrix[j][i] = t;
    }
  }

  for (const row of matrix) {
    console.log(row.join(' '));
  }
}

main(fs.readFileSync(0, 'utf8'));
