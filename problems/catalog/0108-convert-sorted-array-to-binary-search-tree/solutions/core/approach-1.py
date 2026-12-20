def sortedArrayToBST(nums):
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    def build(l, r):
        if l > r:
            return None
        mid = (l + r) // 2
        return TreeNode(nums[mid], build(l, mid - 1), build(mid + 1, r))

    return build(0, len(nums) - 1)