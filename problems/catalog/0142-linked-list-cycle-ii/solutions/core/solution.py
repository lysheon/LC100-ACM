def detectCycle(head):
    slow = fast = head
    # 第一阶段：快慢指针，相遇则有环
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            # 第二阶段：从头节点与相遇点同步各走一步，相遇处即环入口
            p = head
            while p is not slow:
                p = p.next
                slow = slow.next
            return p
    return None
