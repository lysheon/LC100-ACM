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
head = dummy.next

# 快慢指针找中点
slow = fast = head
while fast is not None and fast.next is not None:
    slow = slow.next
    fast = fast.next.next
# 反转后半段
prev = None
while slow is not None:
    nxt = slow.next
    slow.next = prev
    prev = slow
    slow = nxt
# 两端对撞比较
left, right = head, prev
ok = True
while right is not None:
    if left.val != right.val:
        ok = False
        break
    left = left.next
    right = right.next
print('true' if ok else 'false')
