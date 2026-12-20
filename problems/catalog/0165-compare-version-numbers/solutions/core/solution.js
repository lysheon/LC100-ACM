function compareVersion(version1, version2) {
    const a = version1.split('.'), b = version2.split('.');
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const x = Number(a[i] || 0), y = Number(b[i] || 0);
        if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
}
