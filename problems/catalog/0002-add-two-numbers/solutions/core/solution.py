def addTwoNumbers(l1, l2):
    # 判题环境中无法直接引用 ListNode，自定义一个节点类（只要有 val/next 属性即可）
    class Node:
        def __init__(self, val=0):
            self.val = val
            self.next = None

    dummy = Node()  # 哑节点，简化头节点处理
    cur = dummy
    carry = 0
    while l1 is not None or l2 is not None or carry > 0:
        x = l1.val if l1 is not None else 0
        y = l2.val if l2 is not None else 0
        total = x + y + carry
        carry = total // 10  # 新的进位
        cur.next = Node(total % 10)
        cur = cur.next
        if l1 is not None:
            l1 = l1.next
        if l2 is not None:
            l2 = l2.next
    return dummy.next
