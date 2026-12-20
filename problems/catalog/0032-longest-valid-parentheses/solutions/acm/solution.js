const fs = require('node:fs');

function main(input) {
  const s = input.split('\n')[0];

  let ans = 0;
  const stack = [-1];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      stack.push(i);
    } else {
      stack.pop();
      if (stack.length === 0) {
        stack.push(i);
      } else {
        ans = Math.max(ans, i - stack[stack.length - 1]);
      }
    }
  }
  console.log(ans);
}

main(fs.readFileSync(0, 'utf8'));
