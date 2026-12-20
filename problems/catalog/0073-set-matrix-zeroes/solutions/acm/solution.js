const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const [m, n] = lines[0].trim().split(/\s+/).map(Number);
  const matrix = [];
  for (let i = 1; i <= m; i++) {
    matrix.push(lines[i].trim().split(/\s+/).map(Number));
  }

  let col0HasZero = false;
  for (let i = 0; i < m; i++) {
    if (matrix[i][0] === 0) col0HasZero = true;
    for (let j = 1; j < n; j++) {
      if (matrix[i][j] === 0) {
        matrix[i][0] = 0;
        matrix[0][j] = 0;
      }
    }
  }
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 1; j--) {
      if (matrix[i][0] === 0 || matrix[0][j] === 0) {
        matrix[i][j] = 0;
      }
    }
    if (col0HasZero) matrix[i][0] = 0;
  }

  for (const row of matrix) {
    console.log(row.join(' '));
  }
}

main(fs.readFileSync(0, 'utf8'));
