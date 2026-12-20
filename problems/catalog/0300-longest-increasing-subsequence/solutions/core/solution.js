var lengthOfLIS = function(nums) {
  // tails[k] = 长度为 k+1 的递增子序列的最小结尾值（tails 始终严格递增）
  const tails = [];
  for (const x of nums) {
    // 二分查找 tails 中第一个 >= x 的下标 lo
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x; // lo == tails.length 时相当于追加，否则替换
  }
  return tails.length;
};
