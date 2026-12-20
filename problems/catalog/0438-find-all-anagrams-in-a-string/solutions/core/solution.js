var findAnagrams = function(s, p) {
  const m = s.length;
  const n = p.length;
  const res = [];
  if (m < n) return res;
  const base = 'a'.charCodeAt(0);
  const cntS = new Array(26).fill(0); // 当前窗口的字母频次
  const cntP = new Array(26).fill(0); // p 的字母频次
  for (let i = 0; i < n; i++) {
    cntS[s.charCodeAt(i) - base]++;
    cntP[p.charCodeAt(i) - base]++;
  }
  const same = function() {
    for (let i = 0; i < 26; i++) {
      if (cntS[i] !== cntP[i]) return false;
    }
    return true;
  };
  if (same()) res.push(0);
  for (let i = n; i < m; i++) {
    cntS[s.charCodeAt(i) - base]++;     // 右端字符进入窗口
    cntS[s.charCodeAt(i - n) - base]--; // 左端字符离开窗口
    if (same()) res.push(i - n + 1);
  }
  return res;
};
