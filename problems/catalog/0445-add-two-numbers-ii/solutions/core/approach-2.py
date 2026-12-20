class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def addTwoNumbers(l1, l2):
    def length(p):
        n = 0
        while p:
            n += 1
            p = p.next
        return n
    diff = length(l1) - length(l2)
    for _ in range(diff):
        l2 = ListNode(0, l2)
    for _ in range(-diff):
        l1 = ListNode(0, l1)
    def add(a, b):
        if not a:
            return None, 0
        tail, carry = add(a.next, b.next)
        carry, d = divmod(a.val + b.val + carry, 10)
        return ListNode(d, tail), carry
    head, carry = add(l1, l2)
    return ListNode(carry, head) if carry else head
