var pathSum = function(root, targetSum) {
  // 前缀和 + 哈希表：curr 为根到当前节点的路径和，
  // 若 curr - targetSum 曾在祖先路径上出现过，中间那段就是一条合法路径
  const map = new Map(); // 前缀和 -> 出现次数
  map.set(0, 1); // 空前缀：从根开始的路径
  let count = 0;
  const dfs = (node, curr) => {
    if (node === null) return;
    curr += node.val;
    count += map.get(curr - targetSum) || 0;
    map.set(curr, (map.get(curr) || 0) + 1);
    dfs(node.left, curr);
    dfs(node.right, curr);
    map.set(curr, map.get(curr) - 1); // 回溯：离开当前子树前撤销本层的前缀和
  };
  dfs(root, 0);
  return count;
};
