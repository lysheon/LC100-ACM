var topKFrequent = function(nums, k) {
  const cnt = new Map(); // 元素 -> 出现次数
  for (const x of nums) {
    cnt.set(x, (cnt.get(x) || 0) + 1);
  }
  // 桶排序：buckets[f] 存放所有出现 f 次的元素
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, c] of cnt) {
    buckets[c].push(num);
  }
  const ans = [];
  for (let f = buckets.length - 1; f >= 0 && ans.length < k; f--) {
    for (const num of buckets[f]) {
      ans.push(num);
      if (ans.length === k) break;
    }
  }
  return ans;
};
