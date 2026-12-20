def levelOrder(root):
    ans = []
    if root is None:
        return ans
    queue = [root]
    while queue:
        size = len(queue)  # 本层节点数（先固定住）
        level = []
        for _ in range(size):
            node = queue.pop(0)
            level.append(node.val)
            if node.left is not None:
                queue.append(node.left)
            if node.right is not None:
                queue.append(node.right)
        ans.append(level)
    return ans
