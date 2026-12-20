var levelOrder = function(root) {
  const ans = [];
  if (root === null) return ans;
  const queue = [root];
  while (queue.length > 0) {
    const size = queue.length; // 本层节点数（先固定住）
    const level = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      level.push(node.val);
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    ans.push(level);
  }
  return ans;
};
