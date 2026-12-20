class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reorderList(head):
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    cur, slow.next = slow.next, None
    right = None
    while cur:
        nxt = cur.next
        cur.next = right
        right, cur = cur, nxt
    while right:
        a, b = head.next, right.next
        head.next, right.next = right, a
        head, right = a, b
