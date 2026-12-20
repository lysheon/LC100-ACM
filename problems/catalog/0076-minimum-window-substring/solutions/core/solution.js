var minWindow = function(s, t) {
  const need = new Map(); // 字符 -> 窗口还缺几个
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = t.length; // 窗口总共还缺多少个字符（含重复计数）
  let start = 0;
  let minLen = Infinity;
  let left = 0;
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (need.has(c)) {
      if (need.get(c) > 0) missing--; // 真正补上了一个缺口
      need.set(c, need.get(c) - 1);
    }
    while (missing === 0) { // 窗口已覆盖 t，尝试收缩左边界
      if (right - left + 1 < minLen) {
        minLen = right - left + 1;
        start = left;
      }
      const d = s[left];
      if (need.has(d)) {
        need.set(d, need.get(d) + 1);
        if (need.get(d) > 0) missing++; // d 从富余变成缺失
      }
      left++;
    }
  }
  return minLen === Infinity ? '' : s.slice(start, start + minLen);
};
