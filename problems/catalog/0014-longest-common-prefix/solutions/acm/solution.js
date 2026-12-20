function longestCommonPrefix(strs) {
    for (let i = 0; i < strs[0].length; i++)
        for (const s of strs)
            if (s[i] !== strs[0][i]) return strs[0].slice(0, i);
    return strs[0];
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const strs = lines.slice(1, Number(lines[0]) + 1);
console.log(longestCommonPrefix(strs));
