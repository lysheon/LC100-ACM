var lengthOfLongestSubstring = function(s) {
  const last = new Map(); // 字符 -> 最近一次出现的下标
  let left = 0;  // 窗口左边界
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    // ch 在窗口内出现过：左边界跳到它上次出现位置的右边
    if (last.has(ch) && last.get(ch) >= left) {
      left = last.get(ch) + 1;
    }
    last.set(ch, right);
    const len = right - left + 1;
    if (len > best) best = len;
  }
  return best;
};
