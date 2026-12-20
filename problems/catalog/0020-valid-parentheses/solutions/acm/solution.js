const fs = require('node:fs');

function main(input) {
  const s = input.split('\n')[0];

  const pair = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  let ok = true;
  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else {
      if (stack.length === 0 || stack[stack.length - 1] !== pair[ch]) {
        ok = false;
        break;
      }
      stack.pop();
    }
  }
  if (stack.length !== 0) ok = false;
  console.log(ok ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
