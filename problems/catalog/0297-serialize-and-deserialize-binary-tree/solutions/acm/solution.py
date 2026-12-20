class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

class Codec:
    def serialize(self, root):
        out, stack = [], [root]
        while stack:
            p = stack.pop()
            if p is None:
                out.append('#')
            else:
                out.append(str(p.val))
                stack.extend([p.right, p.left])
        return ' '.join(out)

    def deserialize(self, data):
        dummy = TreeNode()
        slots = [(dummy, 'left')]
        for token in data.split():
            parent, side = slots.pop()
            if token == '#':
                continue
            p = TreeNode(int(token))
            setattr(parent, side, p)
            slots.extend([(p, 'right'), (p, 'left')])
        return dummy.left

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

from collections import deque

data = Codec().serialize(read_tree())
print(data)
q = deque([Codec().deserialize(data)])
out = []
while q:
    p = q.popleft()
    out.append(str(p.val) if p else 'null')
    if p:
        q.extend([p.left, p.right])
while out and out[-1] == 'null':
    out.pop()
print(*(out or ['null']))
