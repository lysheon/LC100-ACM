def mergeKLists(lists):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    def merge_two(a, b):
        dummy = tail = Node()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next

    def solve(l, r):
        if l > r:
            return None
        if l == r:
            return lists[l]
        mid = (l + r) // 2
        return merge_two(solve(l, mid), solve(mid + 1, r))

    return solve(0, len(lists) - 1)