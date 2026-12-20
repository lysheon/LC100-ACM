var longestConsecutive = function(nums) {
  const set = new Set(nums); // 去重 + O(1) 存在性查询
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue; // x 不是某段序列的起点，跳过
    let cur = x;
    while (set.has(cur + 1)) cur++; // 从起点一路扩展
    best = Math.max(best, cur - x + 1);
  }
  return best;
};
