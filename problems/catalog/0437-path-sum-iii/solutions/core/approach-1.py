def pathSum(root, targetSum):
    def count_from(node, remain):
        if not node:
            return 0
        hit = 1 if node.val == remain else 0
        return hit + count_from(node.left, remain - node.val) + count_from(node.right, remain - node.val)

    if not root:
        return 0
    return (
        count_from(root, targetSum)
        + pathSum(root.left, targetSum)
        + pathSum(root.right, targetSum)
    )