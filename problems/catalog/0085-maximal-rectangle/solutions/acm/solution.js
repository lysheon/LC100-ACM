function maximalRectangle(matrix) {
    const h = Array(matrix[0].length + 1).fill(0);
    let ans = 0;
    for (const row of matrix) {
        row.forEach((c, i) => { h[i] = c === '1' ? h[i] + 1 : 0; });
        const stack = [-1];
        for (let i = 0; i < h.length; i++) {
            while (stack.length > 1 && h[stack.at(-1)] >= h[i]) {
                const top = stack.pop();
                ans = Math.max(ans, h[top] * (i - stack.at(-1) - 1));
            }
            stack.push(i);
        }
    }
    return ans;
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const [m, n] = lines[0].split(' ').map(Number);
const matrix = lines.slice(1, m + 1).map(row => row.split(''));
console.log(maximalRectangle(matrix));
