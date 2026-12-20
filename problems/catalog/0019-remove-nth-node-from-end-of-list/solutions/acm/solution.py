import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

lines = sys.stdin.read().split('\n')
length = int(lines[0])
vals = list(map(int, lines[1].split())) if length > 0 else []
n = int(lines[2])

# 构造链表
dummy = ListNode()
cur = dummy
for v in vals:
    cur.next = ListNode(v)
    cur = cur.next

# 双指针：fast 先走 n 步，再与 slow 同步走到 fast 为尾节点
fast = slow = dummy
for _ in range(n):
    fast = fast.next
while fast.next is not None:
    fast = fast.next
    slow = slow.next
slow.next = slow.next.next

# 输出删除后的链表
out = []
node = dummy.next
while node is not None:
    out.append(str(node.val))
    node = node.next
print(' '.join(out))
