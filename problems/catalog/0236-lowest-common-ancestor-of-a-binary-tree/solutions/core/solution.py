def lowestCommonAncestor(root, p, q):
    # 后序遍历：空节点、或遇到 p / q 本身时直接返回当前节点
    if root is None or root is p or root is q:
        return root
    left = lowestCommonAncestor(root.left, p, q)    # 左子树中找到的节点
    right = lowestCommonAncestor(root.right, p, q)  # 右子树中找到的节点
    if left is not None and right is not None:
        return root  # p、q 分居两侧，当前节点即 LCA
    return left if left is not None else right  # 否则把非空的一侧结果向上传递
