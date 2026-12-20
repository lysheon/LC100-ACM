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

# 「根 → 右 → 左」DFS：每层第一个被访问到的节点即为右视图的一员
out = []
def dfs(node, depth):
    if node is None:
        return
    if depth == len(out):
        out.append(str(node.val))
    dfs(node.right, depth + 1)
    dfs(node.left, depth + 1)

dfs(root, 0)
print(' '.join(out))
