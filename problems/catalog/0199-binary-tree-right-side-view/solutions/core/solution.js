var rightSideView = function(root) {
  const res = [];
  const dfs = function(node, depth) {
    if (node === null) return;
    // 按「根 → 右 → 左」遍历：每层第一个被访问到的节点就是最右侧节点
    if (depth === res.length) res.push(node.val);
    dfs(node.right, depth + 1);
    dfs(node.left, depth + 1);
  };
  dfs(root, 0);
  return res;
};
