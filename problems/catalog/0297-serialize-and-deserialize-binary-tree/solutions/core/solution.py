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
