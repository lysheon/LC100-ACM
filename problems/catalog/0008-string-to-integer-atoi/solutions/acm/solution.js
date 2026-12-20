function myAtoi(s) {
    let i = 0, sign = 1, v = 0;
    while (s[i] === ' ') i++;
    if (s[i] === '+' || s[i] === '-') sign = s[i++] === '-' ? -1 : 1;
    const limit = sign < 0 ? 2147483648 : 2147483647;
    while (s[i] >= '0' && s[i] <= '9') {
        v = v * 10 + Number(s[i++]);
        if (v >= limit) return sign * limit;
    }
    return sign * v || 0;
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const s = lines[0];
console.log(myAtoi(s));
