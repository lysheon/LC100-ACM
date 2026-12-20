var orangesRotting = function(grid) {
  const m = grid.length, n = grid[0].length;
  const queue = []; // 多源 BFS：所有初始腐烂橘子同时入队
  let fresh = 0;
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let minutes = 0;
  let head = 0; // 用下标当队头指针，避免 shift 的开销
  while (head < queue.length && fresh > 0) {
    const size = queue.length - head; // 当前这一层（同一分钟腐烂的橘子）
    for (let i = 0; i < size; i++) {
      const [r, c] = queue[head++];
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === 1) {
          grid[nr][nc] = 2; // 感染并充当 visited 标记
          fresh--;
          queue.push([nr, nc]);
        }
      }
    }
    minutes++; // 每处理完一层，时间过去一分钟
  }
  return fresh === 0 ? minutes : -1; // 还有新鲜橘子剩下说明烂不到
};
