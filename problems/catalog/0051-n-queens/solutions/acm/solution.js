const fs = require('node:fs');

function main(input) {
  const n = Number(input.split('\n')[0]);

  const res = [];
  const cols = new Array(n).fill(-1);
  const usedCol = new Array(n).fill(false);
  const usedD1 = new Array(2 * n - 1).fill(false);
  const usedD2 = new Array(2 * n - 1).fill(false);

  const dfs = (r) => {
    if (r === n) {
      res.push(cols.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      const d1 = r - c + n - 1;
      const d2 = r + c;
      if (usedCol[c] || usedD1[d1] || usedD2[d2]) continue;
      cols[r] = c;
      usedCol[c] = usedD1[d1] = usedD2[d2] = true;
      dfs(r + 1);
      usedCol[c] = usedD1[d1] = usedD2[d2] = false;
    }
  };
  dfs(0);

  // 每个方案连续输出 n 行，方案之间空一行；无解时自然没有输出
  for (let i = 0; i < res.length; i++) {
    if (i > 0) console.log('');
    for (const row of res[i]) console.log(row);
  }
}

main(fs.readFileSync(0, 'utf8'));
