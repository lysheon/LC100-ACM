const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const nums = lines[1].trim().split(/\s+/).map(Number);
  const target = Number(lines[2]);

  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (map.has(need)) {
      console.log(map.get(need), i);
      return;
    }
    map.set(nums[i], i);
  }
}

main(fs.readFileSync(0, 'utf8'));
