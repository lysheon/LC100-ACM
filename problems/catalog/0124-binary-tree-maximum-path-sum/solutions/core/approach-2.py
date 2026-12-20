def maxPathSum(root):
    if not root:
        return 0
    order = []
    stack = [root]
    while stack:
        node = stack.pop()
        order.append(node)
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    dp = {None: 0}
    ans = float('-inf')
    for node in reversed(order):
        l = max(dp[node.left], 0)
        r = max(dp[node.right], 0)
        ans = max(ans, node.val + l + r)
        dp[node] = node.val + max(l, r)
    return ans