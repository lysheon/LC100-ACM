var findKthLargest = function(nums, k) {
  // 第 k 大 = 升序排序后下标为 n - k 的元素
  const partition = function(lo, hi) {
    const mid = (lo + hi) >> 1;
    let t = nums[mid]; nums[mid] = nums[hi]; nums[hi] = t; // 中间元素作 pivot 换到末尾
    const pivot = nums[hi];
    let i = lo; // i 左侧都是小于 pivot 的元素
    for (let j = lo; j < hi; j++) {
      if (nums[j] < pivot) {
        t = nums[i]; nums[i] = nums[j]; nums[j] = t;
        i++;
      }
    }
    t = nums[i]; nums[i] = nums[hi]; nums[hi] = t;
    return i; // pivot 的最终位置
  };

  const target = nums.length - k;
  let lo = 0;
  let hi = nums.length - 1;
  while (true) {
    const p = partition(lo, hi);
    if (p === target) return nums[p];
    if (p < target) lo = p + 1;
    else hi = p - 1;
  }
};
