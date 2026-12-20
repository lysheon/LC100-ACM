def removeNthFromEnd(head, n):
    # 判题环境不提供 ListNode 类，哨兵节点自行定义
    class ListNode:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = ListNode(0, head)  # 哨兵：统一处理删除头节点的情况
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next  # 拉开 n 步间距
    while fast.next is not None:  # fast 到尾时，slow 正好在待删节点的前驱
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next
