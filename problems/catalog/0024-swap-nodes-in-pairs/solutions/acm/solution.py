import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

lines = sys.stdin.read().split('\n')
n = int(lines[0])
vals = list(map(int, lines[1].split())) if n > 0 else []

# 构造链表
dummy = ListNode()
cur = dummy
for v in vals:
    cur.next = ListNode(v)
    cur = cur.next

# 递归两两交换
def swap_pairs(h):
    if h is None or h.next is None:
        return h
    second = h.next
    h.next = swap_pairs(second.next)
    second.next = h
    return second

head = swap_pairs(dummy.next)

# 输出交换后的链表
out = []
while head is not None:
    out.append(str(head.val))
    head = head.next
print(' '.join(out))
