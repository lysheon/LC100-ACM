const fs = require('node:fs');

function main(input) {
  const s = input.split('\n')[0];

  const res = [];
  const path = [];

  const isPal = (l, r) => {
    while (l < r) {
      if (s[l] !== s[r]) return false;
      l++;
      r--;
    }
    return true;
  };

  const dfs = (start) => {
    if (start === s.length) {
      res.push(path.slice());
      return;
    }
    for (let end = start; end < s.length; end++) {
      if (isPal(start, end)) {
        path.push(s.slice(start, end + 1));
        dfs(end + 1);
        path.pop();
      }
    }
  };
  dfs(0);

  // 每种方案拼成一行（各段空格分隔），按字典序排序后输出
  const out = res.map((p) => p.join(' '));
  out.sort();
  console.log(out.join('\n'));
}

main(fs.readFileSync(0, 'utf8'));
