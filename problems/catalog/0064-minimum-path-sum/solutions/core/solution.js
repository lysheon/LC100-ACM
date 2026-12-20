var minPathSum = function(grid) {
  const m = grid.length, n = grid[0].length;
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (i === 0 && j === 0) continue; // 起点本身就是初值
      const up = i > 0 ? grid[i - 1][j] : Infinity;   // 从上方来
      const left = j > 0 ? grid[i][j - 1] : Infinity; // 从左方来
      grid[i][j] += Math.min(up, left); // f(i, j) = grid[i][j] + min(f(i-1, j), f(i, j-1))
    }
  }
  return grid[m - 1][n - 1];
};
