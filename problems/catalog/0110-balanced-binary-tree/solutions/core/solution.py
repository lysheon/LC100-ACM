class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def isBalanced(root):
    stack, heights = [(root, False)], []
    while stack:
        p, visited = stack.pop()
        if not p:
            heights.append(0)
        elif not visited:
            stack.extend([(p, True), (p.right, False), (p.left, False)])
        else:
            r, l = heights.pop(), heights.pop()
            if abs(l - r) > 1:
                return False
            heights.append(max(l, r) + 1)
    return True
