function compareVersion(version1, version2) {
    const a = version1.split('.'), b = version2.split('.');
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const x = Number(a[i] || 0), y = Number(b[i] || 0);
        if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const version1 = lines[0];
const version2 = lines[1];
console.log(compareVersion(version1, version2));
