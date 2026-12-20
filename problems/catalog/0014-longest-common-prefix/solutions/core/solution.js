function longestCommonPrefix(strs) {
    for (let i = 0; i < strs[0].length; i++)
        for (const s of strs)
            if (s[i] !== strs[0][i]) return strs[0].slice(0, i);
    return strs[0];
}
