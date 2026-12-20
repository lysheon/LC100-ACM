function mySqrt(x) {
    let l = 1, r = x;
    while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        if (mid <= Math.floor(x / mid)) l = mid + 1;
        else r = mid - 1;
    }
    return r;
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const x = Number(lines[0]);
console.log(mySqrt(x));
