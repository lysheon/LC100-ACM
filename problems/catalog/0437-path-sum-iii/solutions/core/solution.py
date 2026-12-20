def pathSum(root, targetSum):
    # 前缀和 + 哈希表：curr 为根到当前节点的路径和，
    # 若 curr - targetSum 曾在祖先路径上出现过，中间那段就是一条合法路径
    prefix = {0: 1}  # 前缀和 -> 出现次数；0 对应从根开始的路径
    count = 0

    def dfs(node, curr):
        nonlocal count
        if node is None:
            return
        curr += node.val
        count += prefix.get(curr - targetSum, 0)
        prefix[curr] = prefix.get(curr, 0) + 1
        dfs(node.left, curr)
        dfs(node.right, curr)
        prefix[curr] -= 1  # 回溯：离开当前子树前撤销本层的前缀和

    dfs(root, 0)
    return count
