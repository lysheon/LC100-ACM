def buildTree(preorder, inorder):
    # 判题环境不提供 TreeNode 类，需要新建节点时自行定义（判题只读 val/left/right 属性）
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    index = {v: i for i, v in enumerate(inorder)}  # 中序：值 -> 下标
    pre = 0  # 前序序列中当前子树根的位置

    def build(lo, hi):  # 中序区间 [lo, hi]
        nonlocal pre
        if lo > hi:
            return None
        node = TreeNode(preorder[pre])
        pre += 1
        mid = index[node.val]
        node.left = build(lo, mid - 1)   # 先建左子树，按序消费前序序列
        node.right = build(mid + 1, hi)
        return node

    return build(0, len(inorder) - 1)
