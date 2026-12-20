var buildTree = function(preorder, inorder) {
  const index = new Map(); // 中序：值 -> 下标
  for (let i = 0; i < inorder.length; i++) index.set(inorder[i], i);
  let pre = 0; // 前序序列中当前子树根的位置
  const build = function(lo, hi) { // 中序区间 [lo, hi]
    if (lo > hi) return null;
    const node = { val: preorder[pre++], left: null, right: null };
    const mid = index.get(node.val);
    node.left = build(lo, mid - 1);  // 先建左子树，按序消费前序序列
    node.right = build(mid + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
};
