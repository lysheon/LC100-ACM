var setZeroes = function(matrix) {
  const m = matrix.length;
  const n = matrix[0].length;
  // 用第一行、第一列作为标记位；matrix[0][0] 只负责标记第一行，
  // “第一列是否有零”用单独变量记录，否则两个含义会冲突
  let col0HasZero = false;
  for (let i = 0; i < m; i++) {
    if (matrix[i][0] === 0) col0HasZero = true;
    for (let j = 1; j < n; j++) {
      if (matrix[i][j] === 0) {
        matrix[i][0] = 0; // 第 i 行需要置零
        matrix[0][j] = 0; // 第 j 列需要置零
      }
    }
  }
  // 从右下角往回处理：保证读到的标记位还没被自己覆盖
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 1; j--) {
      if (matrix[i][0] === 0 || matrix[0][j] === 0) {
        matrix[i][j] = 0;
      }
    }
    if (col0HasZero) matrix[i][0] = 0;
  }
};
