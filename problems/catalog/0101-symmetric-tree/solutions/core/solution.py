def isSymmetric(root):
    # 判断两棵树是否互为镜像
    def is_mirror(a, b):
        if a is None and b is None:
            return True
        if a is None or b is None:
            return False
        return (
            a.val == b.val
            and is_mirror(a.left, b.right)   # 外侧对外侧
            and is_mirror(a.right, b.left)   # 内侧对内侧
        )

    return root is None or is_mirror(root.left, root.right)
