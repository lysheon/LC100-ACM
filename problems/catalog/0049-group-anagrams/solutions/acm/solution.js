const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const strs = n > 0 ? lines[1].split(' ') : [];

  const groups = new Map(); // 排序后的签名 -> 同组字符串
  for (const s of strs) {
    const key = s.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }

  // 组内保持输入顺序，所有行按字典序升序排序后逐行输出
  const out = Array.from(groups.values()).map((g) => g.join(' '));
  out.sort();
  for (const line of out) {
    console.log(line);
  }
}

main(fs.readFileSync(0, 'utf8'));
