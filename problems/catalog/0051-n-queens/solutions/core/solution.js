var solveNQueens = function(n) {
  const res = [];
  const cols = new Array(n).fill(-1); // cols[r] 为第 r 行皇后所在列
  const usedCol = new Array(n).fill(false);
  const usedD1 = new Array(2 * n - 1).fill(false); // 主对角线：r - c 为定值
  const usedD2 = new Array(2 * n - 1).fill(false); // 副对角线：r + c 为定值

  const dfs = (r) => {
    if (r === n) {
      // 所有行都放好了，按 cols 生成棋盘
      res.push(cols.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      const d1 = r - c + n - 1; // 加 n - 1 使下标非负
      const d2 = r + c;
      if (usedCol[c] || usedD1[d1] || usedD2[d2]) continue;
      cols[r] = c;
      usedCol[c] = usedD1[d1] = usedD2[d2] = true;
      dfs(r + 1);
      usedCol[c] = usedD1[d1] = usedD2[d2] = false; // 撤销标记
    }
  };
  dfs(0);
  return res;
};
