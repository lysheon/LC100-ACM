def sortList(head):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    if not head or not head.next:
        return head
    length = 0
    cur = head
    while cur:
        length += 1
        cur = cur.next

    def split(node, step):
        for _ in range(step - 1):
            if not node:
                break
            node = node.next
        if not node:
            return None
        rest = node.next
        node.next = None
        return rest

    def merge(a, b):
        dummy = tail = Node()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        while tail.next:
            tail = tail.next
        return dummy.next, tail

    dummy = Node(0, head)
    step = 1
    while step < length:
        prev, cur = dummy, dummy.next
        while cur:
            left = cur
            right = split(left, step)
            cur = split(right, step)
            merged_head, merged_tail = merge(left, right)
            prev.next = merged_head
            prev = merged_tail
        step <<= 1
    return dummy.next