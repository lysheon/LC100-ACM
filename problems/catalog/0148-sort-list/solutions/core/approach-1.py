def sortList(head):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    def merge(a, b):
        dummy = tail = Node()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next

    if not head or not head.next:
        return head
    slow, fast = head, head.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    mid = slow.next
    slow.next = None
    return merge(sortList(head), sortList(mid))