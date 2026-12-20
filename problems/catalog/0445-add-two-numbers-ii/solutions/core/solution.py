class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def addTwoNumbers(l1, l2):
    def digits(p):
        a = []
        while p:
            a.append(p.val)
            p = p.next
        return a
    a, b = digits(l1), digits(l2)
    head, carry = None, 0
    while a or b or carry:
        if a:
            carry += a.pop()
        if b:
            carry += b.pop()
        carry, d = divmod(carry, 10)
        head = ListNode(d, head)
    return head
