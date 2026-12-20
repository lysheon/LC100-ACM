def flatten(root):
    cur = root
    while cur is not None:
        if cur.left is not None:
            # 左子树的最右节点：前序遍历中左子树的最后一个节点
            prev = cur.left
            while prev.right is not None:
                prev = prev.right
            prev.right = cur.right  # 原右子树接到它后面
            cur.right = cur.left    # 左子树整体移到右侧
            cur.left = None
        cur = cur.right
