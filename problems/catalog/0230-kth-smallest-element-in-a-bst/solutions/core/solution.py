def kthSmallest(root, k):
    count = 0  # 已访问的节点数
    ans = 0

    def dfs(node):
        nonlocal count, ans
        if node is None or count >= k:
            return  # 已找到答案，提前终止
        dfs(node.left)
        count += 1
        if count == k:
            ans = node.val  # 中序第 k 个节点即为答案
            return
        dfs(node.right)

    dfs(root)
    return ans
