import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

lines = sys.stdin.read().split('\n')
n = int(lines[0])
vals = list(map(int, lines[1].split())) if n > 0 else []
pos = int(lines[2])

# 构造带环链表：nodes 保存所有节点，尾节点指向 nodes[pos]
nodes = [ListNode(v) for v in vals]
for i in range(n - 1):
    nodes[i].next = nodes[i + 1]
if 0 <= pos < n:
    nodes[n - 1].next = nodes[pos]
head = nodes[0] if n > 0 else None

# Floyd 快慢指针
slow = fast = head
entry = None
while fast is not None and fast.next is not None:
    slow = slow.next
    fast = fast.next.next
    if slow is fast:
        p = head
        while p is not slow:
            p = p.next
            slow = slow.next
        entry = p
        break

idx = -1
if entry is not None:
    for i, nd in enumerate(nodes):
        if nd is entry:
            idx = i
            break
print(idx)
