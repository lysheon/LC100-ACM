class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reverseBetween(head, left, right):
    pre = dummy = ListNode(0, head)
    for _ in range(left - 1):
        pre = pre.next
    tail = pre.next
    for _ in range(right - left):
        node = tail.next
        tail.next = node.next
        node.next = pre.next
        pre.next = node
    return dummy.next
