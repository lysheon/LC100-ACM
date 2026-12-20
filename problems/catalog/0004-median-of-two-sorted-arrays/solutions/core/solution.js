var findMedianSortedArrays = function(nums1, nums2) {
  // 保证 nums1 是较短的数组，在它上面二分
  if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
  const m = nums1.length;
  const n = nums2.length;
  const half = (m + n + 1) >> 1; // 合并后左半部分的元素个数
  let lo = 0;
  let hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1; // nums1 左半取 i 个
    const j = half - i; // nums2 左半取 j 个
    const l1 = i === 0 ? -Infinity : nums1[i - 1];
    const r1 = i === m ? Infinity : nums1[i];
    const l2 = j === 0 ? -Infinity : nums2[j - 1];
    const r2 = j === n ? Infinity : nums2[j];
    if (l1 <= r2 && l2 <= r1) {
      // 合法划分：左半最大值 <= 右半最小值
      if ((m + n) % 2 === 1) return Math.max(l1, l2);
      return (Math.max(l1, l2) + Math.min(r1, r2)) / 2;
    }
    if (l1 > r2) hi = i - 1; // nums1 左半取多了
    else lo = i + 1;
  }
  return 0;
};
