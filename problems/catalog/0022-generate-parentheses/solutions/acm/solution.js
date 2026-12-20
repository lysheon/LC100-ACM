const fs = require('node:fs');

function main(input) {
  const n = Number(input.trim());

  const ans = [];
  const path = [];
  const dfs = (open, close) => {
    if (path.length === 2 * n) {
      ans.push(path.join(''));
      return;
    }
    if (open < n) {
      path.push('(');
      dfs(open + 1, close);
      path.pop();
    }
    if (close < open) {
      path.push(')');
      dfs(open, close + 1);
      path.pop();
    }
  };
  dfs(0, 0);

  ans.sort(); // 回溯生成的顺序本就是字典序，排序作保险
  for (const s of ans) {
    console.log(s);
  }
}

main(fs.readFileSync(0, 'utf8'));
