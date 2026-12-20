const fs = require('node:fs');

function main(input) {
  const s = input.split('\n')[0];

  const last = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    last[s.charCodeAt(i) - 97] = i;
  }
  const res = [];
  let start = 0;
  let end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last[s.charCodeAt(i) - 97]);
    if (i === end) {
      res.push(end - start + 1);
      start = i + 1;
    }
  }

  console.log(res.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
