var sortedArrayToBST = function(nums) {
  // 把 nums[lo..hi] 建成平衡 BST，返回根节点
  const build = function(lo, hi) {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1; // 中点做根
    const node = { val: nums[mid], left: null, right: null };
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  };
  return build(0, nums.length - 1);
};
