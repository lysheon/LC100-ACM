var lowestCommonAncestor = function(root, p, q) {
  // 后序遍历：空节点、或遇到 p / q 本身时直接返回当前节点
  if (root === null || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);   // 左子树中找到的节点
  const right = lowestCommonAncestor(root.right, p, q); // 右子树中找到的节点
  if (left !== null && right !== null) return root;     // p、q 分居两侧，当前节点即 LCA
  return left !== null ? left : right;                  // 否则把非空的一侧结果向上传递
};
