const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const [m, n] = lines[0].trim().split(/\s+/).map(Number);
  const matrix = [];
  for (let i = 1; i <= m; i++) {
    matrix.push(lines[i].trim().split(/\s+/).map(Number));
  }

  const result = [];
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let j = left; j <= right; j++) result.push(matrix[top][j]);
    top++;
    for (let i = top; i <= bottom; i++) result.push(matrix[i][right]);
    right--;
    if (top <= bottom) {
      for (let j = right; j >= left; j--) result.push(matrix[bottom][j]);
      bottom--;
    }
    if (left <= right) {
      for (let i = bottom; i >= top; i--) result.push(matrix[i][left]);
      left++;
    }
  }

  console.log(result.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
