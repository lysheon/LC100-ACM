var flatten = function(root) {
  let cur = root;
  while (cur !== null) {
    if (cur.left !== null) {
      // 左子树的最右节点：前序遍历中左子树的最后一个节点
      let prev = cur.left;
      while (prev.right !== null) prev = prev.right;
      prev.right = cur.right; // 原右子树接到它后面
      cur.right = cur.left;   // 左子树整体移到右侧
      cur.left = null;
    }
    cur = cur.right;
  }
};
