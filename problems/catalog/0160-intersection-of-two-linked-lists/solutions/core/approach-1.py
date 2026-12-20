def getIntersectionNode(headA, headB):
    seen = set()
    cur = headA
    while cur:
        seen.add(cur)
        cur = cur.next
    cur = headB
    while cur:
        if cur in seen:
            return cur
        cur = cur.next
    return None