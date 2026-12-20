const fs = require('node:fs');

function main(input) {
  const n = Number(input.trim());

  let a = 1, b = 1;
  for (let i = 2; i <= n; i++) {
    const c = a + b;
    a = b;
    b = c;
  }
  console.log(b);
}

main(fs.readFileSync(0, 'utf8'));
