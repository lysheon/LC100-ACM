const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const m = Number(lines[0].trim().split(/\s+/)[0]);
  const grid = [];
  for (let i = 0; i < m; i++) {
    grid.push(lines[i + 1].trim().split(''));
  }

  const rows = grid.length, cols = grid[0].length;
  let count = 0;
  const dfs = (r, c) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        count++;
        dfs(r, c);
      }
    }
  }
  console.log(count);
}

main(fs.readFileSync(0, 'utf8'));
