const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const [m, n] = lines[0].trim().split(/\s+/).map(Number);
  const grid = [];
  for (let i = 0; i < m; i++) {
    grid.push(lines[i + 1].trim().split(/\s+/).map(Number));
  }

  const queue = [];
  let fresh = 0;
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  }

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let minutes = 0;
  let head = 0;
  while (head < queue.length && fresh > 0) {
    const size = queue.length - head;
    for (let i = 0; i < size; i++) {
      const [r, c] = queue[head++];
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === 1) {
          grid[nr][nc] = 2;
          fresh--;
          queue.push([nr, nc]);
        }
      }
    }
    minutes++;
  }

  console.log(fresh === 0 ? minutes : -1);
}

main(fs.readFileSync(0, 'utf8'));
