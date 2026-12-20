def buildTree(preorder, inorder):
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    if not preorder:
        return None
    root = TreeNode(preorder[0])
    stack = [root]
    in_idx = 0
    for val in preorder[1:]:
        node = TreeNode(val)
        if stack[-1].val != inorder[in_idx]:
            stack[-1].left = node
        else:
            parent = None
            while stack and stack[-1].val == inorder[in_idx]:
                parent = stack.pop()
                in_idx += 1
            parent.right = node
        stack.append(node)
    return root