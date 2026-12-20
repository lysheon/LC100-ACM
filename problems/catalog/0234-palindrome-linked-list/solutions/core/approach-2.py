def isPalindrome(head):
    if not head or not head.next:
        return True
    slow = fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next

    def reverse(node):
        prev, cur = None, node
        while cur:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        return prev

    second = reverse(slow.next)
    p1, p2 = head, second
    ok = True
    while p2:
        if p1.val != p2.val:
            ok = False
            break
        p1 = p1.next
        p2 = p2.next
    slow.next = reverse(second)
    return ok