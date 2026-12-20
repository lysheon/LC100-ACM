const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const [m, n] = lines[0].trim().split(/\s+/).map(Number);
  const matrix = [];
  for (let i = 1; i <= m; i++) {
    matrix.push(lines[i].trim().split(/\s+/).map(Number));
  }
  const target = Number(lines[m + 1]);

  let i = 0;
  let j = n - 1;
  let found = false;
  while (i < m && j >= 0) {
    if (matrix[i][j] === target) {
      found = true;
      break;
    }
    if (matrix[i][j] > target) j--;
    else i++;
  }
  console.log(found ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
