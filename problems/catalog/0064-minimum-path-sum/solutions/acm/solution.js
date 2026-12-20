const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const [m, n] = lines[0].trim().split(/\s+/).map(Number);
  const grid = [];
  for (let i = 0; i < m; i++) {
    grid.push(lines[i + 1].trim().split(/\s+/).map(Number));
  }

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (i === 0 && j === 0) continue;
      const up = i > 0 ? grid[i - 1][j] : Infinity;
      const left = j > 0 ? grid[i][j - 1] : Infinity;
      grid[i][j] += Math.min(up, left);
    }
  }
  console.log(grid[m - 1][n - 1]);
}

main(fs.readFileSync(0, 'utf8'));
