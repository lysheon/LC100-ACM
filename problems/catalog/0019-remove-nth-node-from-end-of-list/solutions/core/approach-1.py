def removeNthFromEnd(head, n):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node(0, head)
    length = 0
    cur = head
    while cur:
        length += 1
        cur = cur.next
    prev = dummy
    for _ in range(length - n):
        prev = prev.next
    prev.next = prev.next.next
    return dummy.next