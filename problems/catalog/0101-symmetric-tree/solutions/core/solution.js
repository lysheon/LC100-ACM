var isSymmetric = function(root) {
  // 判断两棵树是否互为镜像
  const isMirror = function(a, b) {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    return (
      a.val === b.val &&
      isMirror(a.left, b.right) && // 外侧对外侧
      isMirror(a.right, b.left)    // 内侧对内侧
    );
  };
  return root === null || isMirror(root.left, root.right);
};
