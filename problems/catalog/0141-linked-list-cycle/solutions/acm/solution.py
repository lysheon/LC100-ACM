import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

lines = sys.stdin.read().split('\n')
n = int(lines[0])
vals = list(map(int, lines[1].split())) if n > 0 else []
pos = int(lines[2])

# 构造链表，记录所有节点以便接环
dummy = ListNode()
cur = dummy
nodes = []
for v in vals:
    cur.next = ListNode(v)
    cur = cur.next
    nodes.append(cur)
head = dummy.next
# pos >= 0 时把尾节点接到 pos 位置的节点上，形成环
if nodes and 0 <= pos < len(nodes):
    cur.next = nodes[pos]

# Floyd 快慢指针判环
slow = head
fast = head
has_cycle = False
while fast is not None and fast.next is not None:
    slow = slow.next
    fast = fast.next.next
    if slow is fast:
        has_cycle = True
        break
print('true' if has_cycle else 'false')
