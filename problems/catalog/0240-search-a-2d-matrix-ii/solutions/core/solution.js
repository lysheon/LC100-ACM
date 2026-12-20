var searchMatrix = function(matrix, target) {
  const m = matrix.length;
  const n = matrix[0].length;
  let i = 0;     // 从右上角 (0, n-1) 出发
  let j = n - 1;
  while (i < m && j >= 0) {
    if (matrix[i][j] === target) return true;
    if (matrix[i][j] > target) {
      j--; // 该列下方的元素都更大，排除整列
    } else {
      i++; // 该行左侧的元素都更小，排除整行
    }
  }
  return false;
};
