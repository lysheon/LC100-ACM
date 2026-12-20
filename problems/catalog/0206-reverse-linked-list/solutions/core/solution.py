def reverseList(head):
    prev = None
    cur = head
    while cur is not None:
        nxt = cur.next  # 暂存后继
        cur.next = prev  # 反转指针
        prev = cur       # prev 前移
        cur = nxt        # cur 前移
    return prev
