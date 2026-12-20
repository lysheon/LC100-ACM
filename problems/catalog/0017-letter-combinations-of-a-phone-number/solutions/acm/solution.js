const fs = require('node:fs');

function main(input) {
  const digits = input.split('\n')[0].trim();

  if (digits.length > 0) {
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
        path.pop();
      }
    };
    dfs(0);

    ans.sort(); // 按字典序输出（回溯生成的顺序本就是字典序，排序作保险）
    for (const s of ans) {
      console.log(s);
    }
  }
}

main(fs.readFileSync(0, 'utf8'));
