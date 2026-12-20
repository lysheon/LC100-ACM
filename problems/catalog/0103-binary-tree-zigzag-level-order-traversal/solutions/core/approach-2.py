class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def zigzagLevelOrder(root):
    stack = [(root, 0)] if root else []
    rows = []
    while stack:
        node, d = stack.pop()
        if d == len(rows):
            rows.append([])
        rows[d].append(node.val)
        if node.right:
            stack.append((node.right, d + 1))
        if node.left:
            stack.append((node.left, d + 1))
    for i in range(1, len(rows), 2):
        rows[i].reverse()
    return rows
