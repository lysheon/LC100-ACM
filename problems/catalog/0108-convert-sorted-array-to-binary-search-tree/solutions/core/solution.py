def sortedArrayToBST(nums):
    # 判题环境不提供 TreeNode 类，在函数内自行定义（判题只读 val/left/right 属性）
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    # 把 nums[lo..hi] 建成平衡 BST，返回根节点
    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2  # 中点做根
        node = TreeNode(nums[mid])
        node.left = build(lo, mid - 1)
        node.right = build(mid + 1, hi)
        return node

    return build(0, len(nums) - 1)
