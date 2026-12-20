const fs = require('node:fs');

function main(input) {
  // 不要对整个 input 用 trim()，否则空串用例会被吞掉
  const s = input.split('\n')[0];

  let start = 0, maxLen = 0;
  const expand = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      l--;
      r++;
    }
    return r - l - 1;
  };
  for (let i = 0; i < s.length; i++) {
    const len = Math.max(expand(i, i), expand(i, i + 1));
    if (len > maxLen) {
      maxLen = len;
      start = i - Math.floor((len - 1) / 2);
    }
  }
  console.log(s.slice(start, start + maxLen));
}

main(fs.readFileSync(0, 'utf8'));
