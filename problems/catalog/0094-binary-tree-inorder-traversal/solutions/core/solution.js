var inorderTraversal = function(root) {
  const res = [];
  const dfs = function(node) {
    if (node === null) return;
    dfs(node.left);       // 左
    res.push(node.val);   // 根
    dfs(node.right);      // 右
  };
  dfs(root);
  return res;
};
