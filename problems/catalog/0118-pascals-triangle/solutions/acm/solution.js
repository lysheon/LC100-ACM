const fs = require('node:fs');

function main(input) {
  const numRows = Number(input.trim().split('\n')[0]);

  const res = [];
  for (let i = 0; i < numRows; i++) {
    const row = new Array(i + 1).fill(1);
    for (let j = 1; j < i; j++) {
      row[j] = res[i - 1][j - 1] + res[i - 1][j];
    }
    res.push(row);
  }

  for (const row of res) {
    console.log(row.join(' '));
  }
}

main(fs.readFileSync(0, 'utf8'));
