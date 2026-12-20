var maxPathSum = function(root) {
  let ans = -Infinity;
  // gain(node)：以 node 为起点、只向下走一条链能得到的最大「单边贡献」
  const gain = (node) => {
    if (node === null) return 0;
    const left = Math.max(0, gain(node.left));   // 负贡献不如不走，直接舍弃
    const right = Math.max(0, gain(node.right));
    // 以 node 为「拐点」的完整路径：左链 + node + 右链
    ans = Math.max(ans, node.val + left + right);
    // 向上返回时只能选一侧延伸，否则路径会分叉
    return node.val + Math.max(left, right);
  };
  gain(root);
  return ans;
};
