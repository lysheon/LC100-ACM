def removeNthFromEnd(head, n):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node(0, head)
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next