import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

lines = sys.stdin.read().split('\n')
k = int(lines[0])

# 解析 k 个链表并构造
lists = []
for i in range(1, k + 1):
    parts = list(map(int, lines[i].split()))
    dummy = ListNode()
    cur = dummy
    for v in parts[1:]:
        cur.next = ListNode(v)
        cur = cur.next
    lists.append(dummy.next)

def merge_two(l1, l2):
    dummy = ListNode()
    cur = dummy
    while l1 is not None and l2 is not None:
        if l1.val <= l2.val:
            cur.next = l1
            l1 = l1.next
        else:
            cur.next = l2
            l2 = l2.next
        cur = cur.next
    cur.next = l1 if l1 is not None else l2
    return dummy.next

arr = [h for h in lists if h is not None]
while len(arr) > 1:
    nxt = []
    for i in range(0, len(arr), 2):
        nxt.append(merge_two(arr[i], arr[i + 1]) if i + 1 < len(arr) else arr[i])
    arr = nxt

out = []
cur = arr[0] if arr else None
while cur is not None:
    out.append(str(cur.val))
    cur = cur.next
print(' '.join(out))
