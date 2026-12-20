import sys

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

lines = sys.stdin.read().split('\n')
n = int(lines[0])
preorder = list(map(int, lines[1].split())) if n > 0 else []
inorder = list(map(int, lines[2].split())) if n > 0 else []

# 哈希表定位中序根下标 + 分治构造
index = {v: i for i, v in enumerate(inorder)}
pre = 0

def build(lo, hi):
    global pre
    if lo > hi:
        return None
    node = TreeNode(preorder[pre])
    pre += 1
    mid = index[node.val]
    node.left = build(lo, mid - 1)
    node.right = build(mid + 1, hi)
    return node

root = build(0, len(inorder) - 1)

# 层序序列化（末尾 null 省略）
out = []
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
