import sys

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

lines = sys.stdin.read().split('\n')
n = int(lines[0])
tokens = lines[1].split() if n > 0 else []
target_sum = int(lines[2])
arr = [None if t == 'null' else int(t) for t in tokens]

# 层序数组构造二叉树
def build_tree(a):
    if not a or a[0] is None:
        return None
    nodes = [None if v is None else TreeNode(v) for v in a]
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

# 前缀和 + 哈希表
prefix = {0: 1}
count = 0

def dfs(node, curr):
    global count
    if node is None:
        return
    curr += node.val
    count += prefix.get(curr - target_sum, 0)
    prefix[curr] = prefix.get(curr, 0) + 1
    dfs(node.left, curr)
    dfs(node.right, curr)
    prefix[curr] -= 1

dfs(build_tree(arr), 0)
print(count)
