var kthSmallest = function(root, k) {
  let count = 0; // 已访问的节点数
  let ans = 0;
  const dfs = function(node) {
    if (node === null || count >= k) return; // 已找到答案，提前终止
    dfs(node.left);
    count += 1;
    if (count === k) {
      ans = node.val; // 中序第 k 个节点即为答案
      return;
    }
    dfs(node.right);
  };
  dfs(root);
  return ans;
};
