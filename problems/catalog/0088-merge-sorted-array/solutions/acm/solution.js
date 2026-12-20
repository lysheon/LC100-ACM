function merge(nums1, m, nums2, n) {
    let i = m - 1, j = n - 1;
    for (let k = m + n - 1; j >= 0; k--) {
        nums1[k] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
    }
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const [m, n] = lines[0].split(' ').map(Number);
const nums1 = lines[1].split(' ').slice(0, m).map(Number).concat(Array(n).fill(0));
const nums2 = lines[2].split(' ').slice(0, n).map(Number);
merge(nums1, m, nums2, n);
console.log(nums1.join(' '));
