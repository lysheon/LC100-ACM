import sys

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

lines = sys.stdin.read().split('\n')
n = int(lines[0])
tokens = lines[1].split() if n > 0 else []
arr = [None if t == 'null' else int(t) for t in tokens]

# 按层序数组构造二叉树
root = None
if arr and arr[0] is not None:
    nodes = [None if v is None else TreeNode(v) for v in arr]
    j = 1
    for i in range(len(nodes)):
        if nodes[i] is None:
            continue
        if j < len(nodes):
            nodes[i].left = nodes[j]
            j += 1
        if j < len(nodes):
            nodes[i].right = nodes[j]
            j += 1
    root = nodes[0]

# 递归翻转
def invert(node):
    if node is None:
        return None
    left = invert(node.left)
    right = invert(node.right)
    node.left = right
    node.right = left
    return node

invert(root)

# 层序序列化：中间 null 保留，末尾 null 省略
out = []
if root is not None:
    queue = [root]
    while queue:
        node = queue.pop(0)
        if node is None:
            out.append('null')
        else:
            out.append(str(node.val))
            queue.append(node.left)
            queue.append(node.right)
    while out and out[-1] == 'null':
        out.pop()
print(' '.join(out))
