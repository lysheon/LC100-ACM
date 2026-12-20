import sys

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

lines = sys.stdin.read().split('\n')
n = int(lines[0])
tokens = lines[1].split() if n > 0 else []
k = int(lines[2])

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

# 中序遍历，第 k 个访问到的节点即为答案
count = 0
ans = 0

def dfs(node):
    global count, ans
    if node is None or count >= k:
        return
    dfs(node.left)
    count += 1
    if count == k:
        ans = node.val
        return
    dfs(node.right)

dfs(root)
print(ans)
