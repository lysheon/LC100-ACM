const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const s = lines[0];
  const p = lines[1];

  const m = s.length;
  const n = p.length;
  const res = [];
  const base = 'a'.charCodeAt(0);
  const cntS = new Array(26).fill(0);
  const cntP = new Array(26).fill(0);
  for (let i = 0; i < n; i++) cntP[p.charCodeAt(i) - base]++;
  if (m >= n) {
    for (let i = 0; i < n; i++) cntS[s.charCodeAt(i) - base]++;
    const same = function() {
      for (let i = 0; i < 26; i++) {
        if (cntS[i] !== cntP[i]) return false;
      }
      return true;
    };
    if (same()) res.push(0);
    for (let i = n; i < m; i++) {
      cntS[s.charCodeAt(i) - base]++;
      cntS[s.charCodeAt(i - n) - base]--;
      if (same()) res.push(i - n + 1);
    }
  }
  console.log(res.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
