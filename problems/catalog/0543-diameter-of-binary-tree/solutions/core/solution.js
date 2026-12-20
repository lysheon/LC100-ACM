var diameterOfBinaryTree = function(root) {
  let ans = 0;
  // 返回以 node 为根的子树高度（节点数），顺带更新直径
  const depth = function(node) {
    if (node === null) return 0;
    const l = depth(node.left);
    const r = depth(node.right);
    ans = Math.max(ans, l + r); // 经过 node 的最长路径 = 左高 + 右高（边数）
    return Math.max(l, r) + 1;
  };
  depth(root);
  return ans;
};
