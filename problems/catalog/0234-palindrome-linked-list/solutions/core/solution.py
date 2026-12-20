def isPalindrome(head):
    # 快慢指针找中点：fast 走两步、slow 走一步，fast 到尾时 slow 在后半段起点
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
    # 两端对撞比较：后半段不长于前半段，右指针先走完
    left, right = head, prev
    while right is not None:
        if left.val != right.val:
            return False
        left = left.next
        right = right.next
    return True
