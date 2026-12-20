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

def read_list():
    n = int(input())
    dummy = tail = ListNode()
    for x in map(int, input().split()):
        tail.next = ListNode(x)
        tail = tail.next
    return dummy.next

l1 = read_list()
l2 = read_list()
node = addTwoNumbers(l1, l2)
values = []
while node:
    values.append(node.val)
    node = node.next
print(*values)
