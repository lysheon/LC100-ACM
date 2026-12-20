def copyRandomList(head):
    class Node:
        def __init__(self, val=0, next=None, random=None):
            self.val = val
            self.next = next
            self.random = random

    if not head:
        return None
    cur = head
    while cur:
        copy = Node(cur.val, cur.next)
        cur.next = copy
        cur = copy.next
    cur = head
    while cur:
        if cur.random:
            cur.next.random = cur.random.next
        cur = cur.next.next
    new_head = head.next
    cur = head
    while cur:
        copy = cur.next
        cur.next = copy.next
        copy.next = copy.next.next if copy.next else None
        cur = cur.next
    return new_head