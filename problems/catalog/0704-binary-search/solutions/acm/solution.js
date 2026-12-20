function search(nums, target) {
    let l = 0, r = nums.length - 1;
    while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        if (nums[mid] === target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const nums = lines[1].split(' ').map(Number);
const target = Number(lines[2]);
console.log(search(nums, target));
