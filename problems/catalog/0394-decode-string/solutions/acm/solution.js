const fs = require('node:fs');

function main(input) {
  const s = input.split('\n')[0];

  const numStack = [];
  const strStack = [];
  let num = 0;
  let cur = '';

  for (const ch of s) {
    if (ch >= '0' && ch <= '9') {
      num = num * 10 + (ch.charCodeAt(0) - 48);
    } else if (ch === '[') {
      numStack.push(num);
      strStack.push(cur);
      num = 0;
      cur = '';
    } else if (ch === ']') {
      const k = numStack.pop();
      cur = strStack.pop() + cur.repeat(k);
    } else {
      cur += ch;
    }
  }
  console.log(cur);
}

main(fs.readFileSync(0, 'utf8'));
