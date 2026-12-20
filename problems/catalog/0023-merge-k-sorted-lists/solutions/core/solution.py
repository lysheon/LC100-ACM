def mergeKLists(lists):
    # 判题环境不提供 ListNode 类，需要新建节点时自行定义（判题只读 val/next 属性）
    class ListNode:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    def merge_two(l1, l2):
        dummy = ListNode()
        cur = dummy
        while l1 is not None and l2 is not None:
            if l1.val <= l2.val:
                cur.next = l1
                l1 = l1.next
            else:
                cur.next = l2
                l2 = l2.next
            cur = cur.next
        cur.next = l1 if l1 is not None else l2
        return dummy.next

    # 两两合并（分治）：每轮把链表两两配对合并，轮数约为 log k
    arr = [h for h in lists if h is not None]
    if not arr:
        return None
    while len(arr) > 1:
        nxt = []
        for i in range(0, len(arr), 2):
            nxt.append(merge_two(arr[i], arr[i + 1]) if i + 1 < len(arr) else arr[i])
        arr = nxt
    return arr[0]
