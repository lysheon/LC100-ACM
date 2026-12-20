import sys

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split())) if n > 0 else []

# 分治建树：中点做根，左右区间分别建左右子树
def build(lo, hi):
    if lo > hi:
        return None
    mid = (lo + hi) // 2
    node = TreeNode(nums[mid])
    node.left = build(lo, mid - 1)
    node.right = build(mid + 1, hi)
    return node

root = build(0, len(nums) - 1)

# 中序遍历（BST 的中序遍历即升序序列）
out = []
def inorder(node):
    if node is None:
        return
    inorder(node.left)
    out.append(str(node.val))
    inorder(node.right)

inorder(root)
print(' '.join(out))
