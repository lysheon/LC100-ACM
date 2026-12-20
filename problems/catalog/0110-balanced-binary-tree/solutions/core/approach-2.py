class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def isBalanced(root):
    order = [root] if root else []
    for node in order:
        if node.left:
            order.append(node.left)
        if node.right:
            order.append(node.right)
    heights = {None: 0}
    for node in reversed(order):
        l, r = heights[node.left], heights[node.right]
        if abs(l - r) > 1:
            return False
        heights[node] = 1 + max(l, r)
    return True
