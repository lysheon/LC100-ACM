def sortList(head):
    # 判题环境不提供 ListNode 类，需要新建节点时自行定义（判题只读 val/next 属性）
    class ListNode:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    def merge_sort(h):
        if h is None or h.next is None:
            return h  # 空或单节点天然有序
        # 快慢指针找中点：slow 停在前半段末尾
        slow = h
        fast = h.next
        while fast is not None and fast.next is not None:
            slow = slow.next
            fast = fast.next.next
        mid = slow.next
        slow.next = None  # 断开前后两半
        left = merge_sort(h)
        right = merge_sort(mid)
        # 合并两个有序链表
        dummy = ListNode()
        cur = dummy
        while left is not None and right is not None:
            if left.val <= right.val:
                cur.next = left
                left = left.next
            else:
                cur.next = right
                right = right.next
            cur = cur.next
        cur.next = left if left is not None else right
        return dummy.next

    return merge_sort(head)
