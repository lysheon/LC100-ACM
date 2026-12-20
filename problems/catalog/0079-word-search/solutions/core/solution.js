var exist = function(board, word) {
  const m = board.length, n = board[0].length;

  // 在格子 (i, j) 处尝试匹配 word[k]
  const dfs = (i, j, k) => {
    if (k === word.length) return true; // 整个单词匹配完成
    if (i < 0 || i >= m || j < 0 || j >= n || board[i][j] !== word[k]) return false;
    const tmp = board[i][j];
    board[i][j] = '#'; // 原地标记，防止同一路径重复访问
    const found =
      dfs(i + 1, j, k + 1) ||
      dfs(i - 1, j, k + 1) ||
      dfs(i, j + 1, k + 1) ||
      dfs(i, j - 1, k + 1);
    board[i][j] = tmp; // 恢复现场
    return found;
  };

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (dfs(i, j, 0)) return true;
    }
  }
  return false;
};
