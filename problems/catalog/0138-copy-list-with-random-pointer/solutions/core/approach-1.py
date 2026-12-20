def copyRandomList(head):
    class Node:
        def __init__(self, val=0, next=None, random=None):
            self.val = val
            self.next = next
            self.random = random

    if not head:
        return None
    mp = {}
    cur = head
    while cur:
        mp[cur] = Node(cur.val)
        cur = cur.next
    cur = head
    while cur:
        mp[cur].next = mp.get(cur.next)
        mp[cur].random = mp.get(cur.random)
        cur = cur.next
    return mp[head]