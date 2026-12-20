var partitionLabels = function(s) {
  const last = new Array(26).fill(0); // 每个字母最后出现的下标
  for (let i = 0; i < s.length; i++) {
    last[s.charCodeAt(i) - 97] = i;
  }
  const res = [];
  let start = 0; // 当前片段起点
  let end = 0;   // 当前片段必须延伸到的最远下标
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last[s.charCodeAt(i) - 97]);
    if (i === end) { // 片段内所有字母都到此为止，切一刀
      res.push(end - start + 1);
      start = i + 1;
    }
  }
  return res;
};
