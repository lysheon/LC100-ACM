import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

lines = sys.stdin.read().split('\n')
n = int(lines[0])
a = list(map(int, lines[1].split())) if n > 0 else []
m = int(lines[2])
b = list(map(int, lines[3].split())) if m > 0 else []

# 由数组构造链表
def build_list(arr):
    dummy = ListNode()
    cur = dummy
    for v in arr:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

l1 = build_list(a)
l2 = build_list(b)

# 逐位相加，结果存入数组
out = []
carry = 0
while l1 is not None or l2 is not None or carry > 0:
    x = l1.val if l1 is not None else 0
    y = l2.val if l2 is not None else 0
    total = x + y + carry
    carry = total // 10
    out.append(str(total % 10))
    if l1 is not None:
        l1 = l1.next
    if l2 is not None:
        l2 = l2.next
print(' '.join(out))
