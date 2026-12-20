const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  const nums = lines[1].trim().split(/\s+/).map(Number);
  const k = Number(lines[2]);

  const partition = function(lo, hi) {
    const mid = (lo + hi) >> 1;
    let t = nums[mid]; nums[mid] = nums[hi]; nums[hi] = t;
    const pivot = nums[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      if (nums[j] < pivot) {
        t = nums[i]; nums[i] = nums[j]; nums[j] = t;
        i++;
      }
    }
    t = nums[i]; nums[i] = nums[hi]; nums[hi] = t;
    return i;
  };

  const target = nums.length - k;
  let lo = 0;
  let hi = nums.length - 1;
  while (true) {
    const p = partition(lo, hi);
    if (p === target) {
      console.log(nums[p]);
      break;
    }
    if (p < target) lo = p + 1;
    else hi = p - 1;
  }
}

main(fs.readFileSync(0, 'utf8'));
