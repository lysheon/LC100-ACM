def inorderTraversal(root):
    res = []

    def dfs(node):
        if node is None:
            return
        dfs(node.left)      # 左
        res.append(node.val)  # 根
        dfs(node.right)     # 右

    dfs(root)
    return res
