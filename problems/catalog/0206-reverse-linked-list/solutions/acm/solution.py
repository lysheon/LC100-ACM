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

# 迭代反转
prev = None
node = dummy.next
while node is not None:
    nxt = node.next
    node.next = prev
    prev = node
    node = nxt

# 输出反转后的链表
out = []
while prev is not None:
    out.append(str(prev.val))
    prev = prev.next
print(' '.join(out))
