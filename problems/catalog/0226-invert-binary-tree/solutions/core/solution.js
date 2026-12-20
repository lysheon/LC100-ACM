var invertTree = function(root) {
  if (root === null) return null;
  const left = invertTree(root.left);   // 先翻转左子树
  const right = invertTree(root.right); // 再翻转右子树
  root.left = right;  // 交换左右子树
  root.right = left;
  return root;
};
