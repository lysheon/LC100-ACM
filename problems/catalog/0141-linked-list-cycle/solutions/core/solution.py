def hasCycle(head):
    slow = head
    fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next        # 慢指针走一步
        fast = fast.next.next   # 快指针走两步
        if slow is fast:        # 相遇说明有环
            return True
    return False  # 快指针走到尽头说明无环
