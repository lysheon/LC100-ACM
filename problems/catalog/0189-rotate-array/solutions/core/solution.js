var rotate = function(nums, k) {
  const n = nums.length;
  k %= n; // k 可能大于 n，轮转 n 步等于没转
  // 三次反转：整体反转 -> 前 k 个反转 -> 后 n - k 个反转
  const reverse = function(l, r) {
    while (l < r) {
      const t = nums[l];
      nums[l] = nums[r];
      nums[r] = t;
      l++;
      r--;
    }
  };
  reverse(0, n - 1);
  reverse(0, k - 1);
  reverse(k, n - 1);
};
