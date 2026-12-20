const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const s = lines[0];
  const t = lines[1];

  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = t.length;
  let start = 0;
  let minLen = Infinity;
  let left = 0;
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (need.has(c)) {
      if (need.get(c) > 0) missing--;
      need.set(c, need.get(c) - 1);
    }
    while (missing === 0) {
      if (right - left + 1 < minLen) {
        minLen = right - left + 1;
        start = left;
      }
      const d = s[left];
      if (need.has(d)) {
        need.set(d, need.get(d) + 1);
        if (need.get(d) > 0) missing++;
      }
      left++;
    }
  }
  console.log(minLen === Infinity ? '' : s.slice(start, start + minLen));
}

main(fs.readFileSync(0, 'utf8'));
