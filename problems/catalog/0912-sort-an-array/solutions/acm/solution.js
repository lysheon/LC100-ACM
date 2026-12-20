function sortArray(nums) {
    function sort(l, r) {
        if (l >= r) return;
        const v = nums[l + Math.floor(Math.random() * (r - l + 1))];
        let i = l, a = l, b = r;
        while (i <= b) {
            if (nums[i] < v) {
                [nums[i], nums[a]] = [nums[a], nums[i]];
                i++; a++;
            } else if (nums[i] > v) {
                [nums[i], nums[b]] = [nums[b], nums[i]];
                b--;
            } else i++;
        }
        sort(l, a - 1);
        sort(b + 1, r);
    }
    sort(0, nums.length - 1);
    return nums;
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const nums = lines[1].split(' ').map(Number);
console.log(sortArray(nums).join(' '));
