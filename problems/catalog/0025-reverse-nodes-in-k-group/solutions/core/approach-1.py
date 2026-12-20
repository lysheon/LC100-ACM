def reverseKGroup(head, k):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node(0, head)
    group_prev = dummy
    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next
            if not kth:
                return dummy.next
        group_next = kth.next
        prev, cur = group_next, group_prev.next
        while cur is not group_next:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        tail = group_prev.next
        group_prev.next = kth
        group_prev = tail