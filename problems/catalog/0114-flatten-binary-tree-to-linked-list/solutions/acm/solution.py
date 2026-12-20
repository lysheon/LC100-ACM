import sys

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

lines = sys.stdin.read().split('\n')
n = int(lines[0])
tokens = lines[1].split() if n > 0 else []

# 按层序构造二叉树（null 表示空节点）
def build_tree(tokens):
    if not tokens or tokens[0] == 'null':
        return None
    nodes = [None if t == 'null' else TreeNode(int(t)) for t in tokens]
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
    return nodes[0]

root = build_tree(tokens)

# 原地展开：寻找左子树最右节点，O(1) 额外空间
cur = root
while cur is not None:
    if cur.left is not None:
        prev = cur.left
        while prev.right is not None:
            prev = prev.right
        prev.right = cur.right
        cur.right = cur.left
        cur.left = None
    cur = cur.right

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
