def copyRandomList(head):
    # 判题环境不提供带 random 的节点类，拷贝节点需自行定义（判题只读 val/next/random 属性）
    class Node:
        def __init__(self, val=0, next=None, random=None):
            self.val = val
            self.next = next
            self.random = random

    if head is None:
        return None
    mapping = {}  # 原节点 -> 拷贝节点
    # 第一遍：为每个原节点创建拷贝节点
    cur = head
    while cur is not None:
        mapping[cur] = Node(cur.val)
        cur = cur.next
    # 第二遍：通过映射把拷贝节点的 next / random 接上
    cur = head
    while cur is not None:
        copy = mapping[cur]
        copy.next = mapping[cur.next] if cur.next is not None else None
        copy.random = mapping[cur.random] if cur.random is not None else None
        cur = cur.next
    return mapping[head]
