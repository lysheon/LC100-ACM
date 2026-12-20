def buildTree(preorder, inorder):
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    pos = {v: i for i, v in enumerate(inorder)}

    def build(pl, pr, il, ir):
        if pl > pr:
            return None
        val = preorder[pl]
        idx = pos[val]
        left_size = idx - il
        root = TreeNode(val)
        root.left = build(pl + 1, pl + left_size, il, idx - 1)
        root.right = build(pl + left_size + 1, pr, idx + 1, ir)
        return root

    return build(0, len(preorder) - 1, 0, len(inorder) - 1)