function restoreIpAddresses(s) {
    const ans = [], path = [];
    function dfs(i) {
        const k = 4 - path.length;
        if (s.length - i < k || s.length - i > 3 * k) return;
        if (!k) {
            ans.push(path.join('.'));
            return;
        }
        for (let j = i + 1; j <= Math.min(i + 3, s.length); j++) {
            const part = s.slice(i, j);
            if ((part.length > 1 && part[0] === '0') || Number(part) > 255) break;
            path.push(part);
            dfs(j);
            path.pop();
        }
    }
    dfs(0);
    return ans;
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const s = lines[0];
console.log(restoreIpAddresses(s).sort().join(' '));
