def reverseKGroup(head, k):
    cur = head
    for _ in range(k):
        if not cur:
            return head
        cur = cur.next
    prev, node = None, head
    for _ in range(k):
        nxt = node.next
        node.next = prev
        prev = node
        node = nxt
    head.next = reverseKGroup(cur, k)
    return prev