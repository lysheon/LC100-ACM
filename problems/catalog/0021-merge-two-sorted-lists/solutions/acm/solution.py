import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

lines = sys.stdin.read().split('\n')
n = int(lines[0])
vals1 = list(map(int, lines[1].split())) if n > 0 else []
m = int(lines[2])
vals2 = list(map(int, lines[3].split())) if m > 0 else []

# 构造链表
def build_list(vals):
    dummy = ListNode()
    cur = dummy
    for v in vals:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

# 递归合并
def merge(l1, l2):
    if l1 is None:
        return l2
    if l2 is None:
        return l1
    if l1.val <= l2.val:
        l1.next = merge(l1.next, l2)
        return l1
    l2.next = merge(l1, l2.next)
    return l2

head = merge(build_list(vals1), build_list(vals2))

# 输出合并后的链表（空链表输出空行）
out = []
while head is not None:
    out.append(str(head.val))
    head = head.next
print(' '.join(out))
