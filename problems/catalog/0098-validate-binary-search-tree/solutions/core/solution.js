var isValidBST = function(root) {
  // node 的值必须落在开区间 (lo, hi) 内；lo / hi 为 null 表示该方向无约束
  const check = function(node, lo, hi) {
    if (node === null) return true;
    if (lo !== null && node.val <= lo) return false; // 必须严格大于下界
    if (hi !== null && node.val >= hi) return false; // 必须严格小于上界
    return check(node.left, lo, node.val) && check(node.right, node.val, hi);
  };
  return check(root, null, null);
};
