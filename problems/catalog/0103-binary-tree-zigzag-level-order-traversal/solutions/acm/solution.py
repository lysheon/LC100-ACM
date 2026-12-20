class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

from collections import deque

def zigzagLevelOrder(root):
    q = deque([root]) if root else deque()
    ans = []
    while q:
        row = []
        for _ in range(len(q)):
            node = q.popleft()
            row.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        if len(ans) % 2:
            row.reverse()
        ans.append(row)
    return ans

def read_tree():
    from collections import deque
    n = int(input())
    if not n:
        return None
    values = iter(input().split())
    root = TreeNode(int(next(values)))
    queue = deque([root])
    while queue:
        node = queue.popleft()
        for side in ('left', 'right'):
            x = next(values, 'null')
            if x != 'null':
                child = TreeNode(int(x))
                setattr(node, side, child)
                queue.append(child)
    return root

root = read_tree()
for level in zigzagLevelOrder(root):
    print(*level)
