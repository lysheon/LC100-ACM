function addStrings(num1, num2) {
    let i = num1.length - 1, j = num2.length - 1, carry = 0;
    const out = [];
    while (i >= 0 || j >= 0 || carry) {
        if (i >= 0) carry += Number(num1[i--]);
        if (j >= 0) carry += Number(num2[j--]);
        out.push(carry % 10);
        carry = Math.floor(carry / 10);
    }
    return out.reverse().join('');
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const num1 = lines[0];
const num2 = lines[1];
console.log(addStrings(num1, num2));
