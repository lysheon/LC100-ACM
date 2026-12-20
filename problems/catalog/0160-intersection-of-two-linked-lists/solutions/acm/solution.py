import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

lines = sys.stdin.read().split('\n')
c = int(lines[0])
shared = list(map(int, lines[1].split())) if c > 0 else []
a = int(lines[2])
a_only = list(map(int, lines[3].split())) if a > 0 else []
b = int(lines[4])
b_only = list(map(int, lines[5].split())) if b > 0 else []

def build(vals):
    dummy = ListNode()
    cur = dummy
    for v in vals:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

# 共享段只构造一次，两条独有段的末尾都指向它：交点在两条链表中是同一个对象
shared_head = build(shared)

def attach(only):
    if not only:
        return shared_head
    h = build(only)
    t = h
    while t.next is not None:
        t = t.next
    t.next = shared_head
    return h

head_a = attach(a_only)
head_b = attach(b_only)

# 双指针：走完自己的链表后换到对方链表头，必在交点（或 None）相遇
pa, pb = head_a, head_b
while pa is not pb:
    pa = head_b if pa is None else pa.next
    pb = head_a if pb is None else pb.next

print('null' if pa is None else pa.val)
