var groupAnagrams = function(strs) {
  const groups = new Map(); // 排序后的签名 -> 同组字符串
  for (const s of strs) {
    const key = s.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return Array.from(groups.values());
};
