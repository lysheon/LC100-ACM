var rotate = function(matrix) {
  const n = matrix.length;
  // 第一步：水平翻转（上下翻转），第 i 行与第 n-1-i 行交换
  for (let i = 0; i < Math.floor(n / 2); i++) {
    const tmp = matrix[i];
    matrix[i] = matrix[n - 1 - i];
    matrix[n - 1 - i] = tmp;
  }
  // 第二步：沿主对角线翻转（转置），交换 matrix[i][j] 与 matrix[j][i]
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const t = matrix[i][j];
      matrix[i][j] = matrix[j][i];
      matrix[j][i] = t;
    }
  }
};
