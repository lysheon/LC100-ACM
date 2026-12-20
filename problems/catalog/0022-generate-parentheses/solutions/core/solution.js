var generateParenthesis = function(n) {
  const ans = [];
  const path = [];
  const dfs = (open, close) => {
    if (path.length === 2 * n) {
      ans.push(path.join(''));
      return;
    }
    if (open < n) {
      path.push('('); // 左括号还没放满 n 个，可以放
      dfs(open + 1, close);
      path.pop();
    }
    if (close < open) {
      path.push(')'); // 右括号少于左括号，放了才合法
      dfs(open, close + 1);
      path.pop();
    }
  };
  dfs(0, 0);
  return ans;
};
