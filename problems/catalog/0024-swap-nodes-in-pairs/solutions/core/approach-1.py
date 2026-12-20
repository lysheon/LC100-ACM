def swapPairs(head):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node(0, head)
    prev = dummy
    while prev.next and prev.next.next:
        a = prev.next
        b = a.next
        prev.next = b
        a.next = b.next
        b.next = a
        prev = a
    return dummy.next