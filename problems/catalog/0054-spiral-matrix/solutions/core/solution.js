var spiralOrder = function(matrix) {
  const result = [];
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let j = left; j <= right; j++) result.push(matrix[top][j]); // 上边：从左到右
    top++;
    for (let i = top; i <= bottom; i++) result.push(matrix[i][right]); // 右边：从上到下
    right--;
    if (top <= bottom) { // 防止只剩一行时重复输出
      for (let j = right; j >= left; j--) result.push(matrix[bottom][j]); // 下边：从右到左
      bottom--;
    }
    if (left <= right) { // 防止只剩一列时重复输出
      for (let i = bottom; i >= top; i--) result.push(matrix[i][left]); // 左边：从下到上
      left++;
    }
  }
  return result;
};
