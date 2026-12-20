def kthSmallest(root, k):
    ans = None

    def dfs(node):
        nonlocal k, ans
        if not node or ans is not None:
            return
        dfs(node.left)
        k -= 1
        if k == 0:
            ans = node.val
            return
        dfs(node.right)

    dfs(root)
    return ans