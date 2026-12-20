const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const mn = lines[0].trim().split(/\s+/).map(Number);
  const m = mn[0], n = mn[1];
  const board = [];
  for (let i = 0; i < m; i++) board.push(lines[1 + i].trim().split(''));
  const word = lines[1 + m].trim();

  const dfs = (i, j, k) => {
    if (k === word.length) return true;
    if (i < 0 || i >= m || j < 0 || j >= n || board[i][j] !== word[k]) return false;
    const tmp = board[i][j];
    board[i][j] = '#';
    const found =
      dfs(i + 1, j, k + 1) ||
      dfs(i - 1, j, k + 1) ||
      dfs(i, j + 1, k + 1) ||
      dfs(i, j - 1, k + 1);
    board[i][j] = tmp;
    return found;
  };

  let ok = false;
  outer:
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (dfs(i, j, 0)) {
        ok = true;
        break outer;
      }
    }
  }
  console.log(ok ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
