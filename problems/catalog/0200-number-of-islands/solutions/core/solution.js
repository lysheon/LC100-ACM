var numIslands = function(grid) {
  const m = grid.length, n = grid[0].length;
  const g = grid.map((row) => row.slice()); // 复制一份，避免修改原始数据
  let count = 0;
  const dfs = (r, c) => {
    if (r < 0 || r >= m || c < 0 || c >= n || g[r][c] !== '1') return;
    g[r][c] = '0'; // 就地淹没，避免重复访问
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  };
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (g[r][c] === '1') {
        count++;     // 发现一座新岛屿
        dfs(r, c);   // 把整座岛屿淹没
      }
    }
  }
  return count;
};
