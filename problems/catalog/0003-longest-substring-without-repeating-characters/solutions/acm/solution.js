const fs = require('node:fs');

function main(input) {
  // 不要对整个 input 用 trim()，否则空串用例会被吞掉
  const s = input.split('\n')[0];

  const last = new Map(); // 字符 -> 最近一次出现的下标
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) {
      left = last.get(ch) + 1;
    }
    last.set(ch, right);
    const len = right - left + 1;
    if (len > best) best = len;
  }
  console.log(best);
}

main(fs.readFileSync(0, 'utf8'));
