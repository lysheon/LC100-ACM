class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def deleteDuplicates(head):
    pre = dummy = ListNode(0, head)
    while pre.next and pre.next.next:
        if pre.next.val == pre.next.next.val:
            x = pre.next.val
            while pre.next and pre.next.val == x:
                pre.next = pre.next.next
        else:
            pre = pre.next
    return dummy.next

def read_list():
    n = int(input())
    dummy = tail = ListNode()
    for x in map(int, input().split()):
        tail.next = ListNode(x)
        tail = tail.next
    return dummy.next

head = read_list()
node = deleteDuplicates(head)
values = []
while node:
    values.append(node.val)
    node = node.next
print(*values)
