def detectCycle(head):
    seen = set()
    cur = head
    while cur:
        if cur in seen:
            return cur
        seen.add(cur)
        cur = cur.next
    return None