def getIntersectionNode(headA, headB):
    pa, pb = headA, headB
    # 各自走完自己的链表后换到对方链表头：
    # pa 走 a + c + b 步、pb 走 b + c + a 步，必在交点（或 None）相遇
    while pa is not pb:
        pa = headB if pa is None else pa.next
        pb = headA if pb is None else pb.next
    return pa
