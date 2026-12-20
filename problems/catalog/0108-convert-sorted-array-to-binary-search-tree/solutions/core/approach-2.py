def sortedArrayToBST(nums):
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    if not nums:
        return None
    mid = (len(nums) - 1) // 2
    root = TreeNode(nums[mid])
    stack = [(root, True, 0, mid - 1), (root, False, mid + 1, len(nums) - 1)]
    while stack:
        parent, is_left, l, r = stack.pop()
        if l > r:
            continue
        m = (l + r) // 2
        node = TreeNode(nums[m])
        if is_left:
            parent.left = node
        else:
            parent.right = node
        stack.append((node, True, l, m - 1))
        stack.append((node, False, m + 1, r))
    return root