var subarraySum = function(nums, k) {
  const count = new Map();
  count.set(0, 1); // 空前缀和为 0 出现过一次
  let pre = 0, ans = 0;
  for (const x of nums) {
    pre += x;
    if (count.has(pre - k)) ans += count.get(pre - k); // 先查
    count.set(pre, (count.get(pre) || 0) + 1); // 后存
  }
  return ans;
};
