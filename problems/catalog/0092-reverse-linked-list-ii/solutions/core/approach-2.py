class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reverseBetween(head, left, right):
    pre = dummy = ListNode(0, head)
    for _ in range(left - 1):
        pre = pre.next
    last, cur = None, pre.next
    for _ in range(right - left + 1):
        nxt = cur.next
        cur.next = last
        last, cur = cur, nxt
    pre.next.next = cur
    pre.next = last
    return dummy.next
