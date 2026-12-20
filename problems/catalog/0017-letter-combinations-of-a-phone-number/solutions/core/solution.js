var letterCombinations = function(digits) {
  if (digits.length === 0) return []; // 空串没有组合
  const map = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];
  const ans = [];
  const path = [];
  const dfs = (i) => {
    if (i === digits.length) {
      ans.push(path.join(''));
      return;
    }
    for (const ch of map[digits[i] - '0']) {
      path.push(ch);
      dfs(i + 1);
      path.pop(); // 撤销选择，尝试下一个字母
    }
  };
  dfs(0);
  return ans;
};
