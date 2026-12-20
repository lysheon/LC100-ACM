def diameterOfBinaryTree(root):
    ans = 0

    # 返回以 node 为根的子树高度（节点数），顺带更新直径
    def depth(node):
        nonlocal ans
        if node is None:
            return 0
        l = depth(node.left)
        r = depth(node.right)
        ans = max(ans, l + r)  # 经过 node 的最长路径 = 左高 + 右高（边数）
        return max(l, r) + 1

    depth(root)
    return ans
