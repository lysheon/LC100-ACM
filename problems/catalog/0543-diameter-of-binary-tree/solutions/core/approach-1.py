def diameterOfBinaryTree(root):
    ans = 0

    def height(node):
        nonlocal ans
        if not node:
            return 0
        lh = height(node.left)
        rh = height(node.right)
        ans = max(ans, lh + rh)
        return 1 + max(lh, rh)

    height(root)
    return ans