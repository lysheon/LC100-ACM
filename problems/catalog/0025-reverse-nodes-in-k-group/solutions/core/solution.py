def reverseKGroup(head, k):
    # 先探出这一组的末尾之后的位置；不足 k 个节点则保持原样
    tail = head
    for _ in range(k):
        if tail is None:
            return head
        tail = tail.next
    # 翻转区间 [head, tail) 内的 k 个节点
    prev = None
    cur = head
    while cur is not tail:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    # head 已成为这一组的尾，接上下一段递归翻转的结果
    head.next = reverseKGroup(tail, k)
    return prev
