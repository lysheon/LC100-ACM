def diameterOfBinaryTree(root):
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
    h = {None: 0}
    ans = 0
    for node in reversed(order):
        lh, rh = h[node.left], h[node.right]
        ans = max(ans, lh + rh)
        h[node] = 1 + max(lh, rh)
    return ans