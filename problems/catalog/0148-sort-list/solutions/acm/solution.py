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

# 归并排序
def sort_list(h):
    if h is None or h.next is None:
        return h
    slow = h
    fast = h.next
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    mid = slow.next
    slow.next = None
    left = sort_list(h)
    right = sort_list(mid)
    dm = ListNode()
    cur = dm
    while left is not None and right is not None:
        if left.val <= right.val:
            cur.next = left
            left = left.next
        else:
            cur.next = right
            right = right.next
        cur = cur.next
    cur.next = left if left is not None else right
    return dm.next

head = sort_list(dummy.next)

# 输出排序后的链表
out = []
while head is not None:
    out.append(str(head.val))
    head = head.next
print(' '.join(out))
