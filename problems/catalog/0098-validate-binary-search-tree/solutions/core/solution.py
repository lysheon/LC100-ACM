def isValidBST(root):
    # node 的值必须落在开区间 (lo, hi) 内；lo / hi 为 None 表示该方向无约束
    def check(node, lo, hi):
        if node is None:
            return True
        if lo is not None and node.val <= lo:
            return False  # 必须严格大于下界
        if hi is not None and node.val >= hi:
            return False  # 必须严格小于上界
        return check(node.left, lo, node.val) and check(node.right, node.val, hi)

    return check(root, None, None)
