var longestPalindrome = function(s) {
  let start = 0, maxLen = 0;
  // 从中心 (l, r) 向两侧扩展，返回得到的回文长度
  const expand = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      l--;
      r++;
    }
    return r - l - 1; // 循环结束时 l、r 停在失配位置，回文在开区间 (l, r)
  };
  for (let i = 0; i < s.length; i++) {
    const len = Math.max(expand(i, i), expand(i, i + 1)); // 奇数 / 偶数两种中心
    if (len > maxLen) {
      maxLen = len;
      start = i - Math.floor((len - 1) / 2); // 统一的回文起点公式
    }
  }
  return s.slice(start, start + maxLen);
};
