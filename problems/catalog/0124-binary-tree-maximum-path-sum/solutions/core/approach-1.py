def maxPathSum(root):
    ans = float('-inf')

    def gain(node):
        nonlocal ans
        if not node:
            return 0
        left = max(gain(node.left), 0)
        right = max(gain(node.right), 0)
        ans = max(ans, node.val + left + right)
        return node.val + max(left, right)

    gain(root)
    return ans