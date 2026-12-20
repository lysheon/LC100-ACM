const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const prices = lines[1].trim().split(/\s+/).map(Number);

  let minPrice = Infinity;
  let best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else if (p - minPrice > best) best = p - minPrice;
  }
  console.log(best);
}

main(fs.readFileSync(0, 'utf8'));
