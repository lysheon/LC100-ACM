var generate = function(numRows) {
  const res = [];
  for (let i = 0; i < numRows; i++) {
    const row = new Array(i + 1).fill(1); // 先整行填 1，自动处理首尾
    for (let j = 1; j < i; j++) {
      row[j] = res[i - 1][j - 1] + res[i - 1][j]; // 肩上两数之和
    }
    res.push(row);
  }
  return res;
};
