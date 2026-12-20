class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

from collections import deque

class Codec:
    def serialize(self, root):
        q, values = deque([root]), []
        while q:
            p = q.popleft()
            values.append(str(p.val) if p else '#')
            if p:
                q.extend([p.left, p.right])
        return ','.join(values)

    def deserialize(self, data):
        if data == '#':
            return None
        parts = iter(data.split(','))
        root = TreeNode(int(next(parts)))
        q = deque([root])
        while q:
            p = q.popleft()
            for side in ('left', 'right'):
                x = next(parts)
                if x != '#':
                    child = TreeNode(int(x))
                    setattr(p, side, child)
                    q.append(child)
        return root
