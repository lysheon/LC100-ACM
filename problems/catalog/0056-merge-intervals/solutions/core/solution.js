var merge = function(intervals) {
  // 按左端点排序，保证重叠的区间彼此相邻
  intervals.sort((a, b) => a[0] - b[0]);
  const ans = [];
  for (const cur of intervals) {
    const last = ans[ans.length - 1];
    if (last && cur[0] <= last[1]) {
      // 与最后一个区间重叠（或相接），合并：右端点取较大者
      last[1] = Math.max(last[1], cur[1]);
    } else {
      // 不重叠，复制一份追加到结果
      ans.push([cur[0], cur[1]]);
    }
  }
  return ans;
};
