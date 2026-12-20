class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

from collections import Counter

def deleteDuplicates(head):
    counts = Counter()
    p = head
    while p:
        counts[p.val] += 1
        p = p.next
    tail = dummy = ListNode()
    while head:
        if counts[head.val] == 1:
            tail.next = head
            tail = head
        head = head.next
    tail.next = None
    return dummy.next
