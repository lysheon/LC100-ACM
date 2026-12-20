const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const m = Number(lines[0]);
  const nums1 = m > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const n = Number(lines[2]);
  const nums2 = n > 0 ? lines[3].trim().split(/\s+/).map(Number) : [];

  // 在较短的数组上二分划分位置
  function median(a, b) {
    if (a.length > b.length) return median(b, a);
    const m = a.length;
    const n = b.length;
    const half = (m + n + 1) >> 1;
    let lo = 0;
    let hi = m;
    while (lo <= hi) {
      const i = (lo + hi) >> 1;
      const j = half - i;
      const l1 = i === 0 ? -Infinity : a[i - 1];
      const r1 = i === m ? Infinity : a[i];
      const l2 = j === 0 ? -Infinity : b[j - 1];
      const r2 = j === n ? Infinity : b[j];
      if (l1 <= r2 && l2 <= r1) {
        if ((m + n) % 2 === 1) return Math.max(l1, l2);
        return (Math.max(l1, l2) + Math.min(r1, r2)) / 2;
      }
      if (l1 > r2) hi = i - 1;
      else lo = i + 1;
    }
    return 0;
  }
  console.log(median(nums1, nums2));
}

main(fs.readFileSync(0, 'utf8'));
