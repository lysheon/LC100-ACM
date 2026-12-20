def maxPathSum(root):
    ans = float('-inf')

    # gain(node)：以 node 为起点、只向下走一条链能得到的最大「单边贡献」
    def gain(node):
        nonlocal ans
        if node is None:
            return 0
        left = max(0, gain(node.left))    # 负贡献不如不走，直接舍弃
        right = max(0, gain(node.right))
        # 以 node 为「拐点」的完整路径：左链 + node + 右链
        ans = max(ans, node.val + left + right)
        # 向上返回时只能选一侧延伸，否则路径会分叉
        return node.val + max(left, right)

    gain(root)
    return ans
