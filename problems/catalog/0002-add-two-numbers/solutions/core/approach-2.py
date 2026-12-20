def addTwoNumbers(l1, l2):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    def dfs(a, b, carry):
        if not a and not b and carry == 0:
            return None
        total = (a.val if a else 0) + (b.val if b else 0) + carry
        node = Node(total % 10)
        node.next = dfs(a.next if a else None, b.next if b else None, total // 10)
        return node

    return dfs(l1, l2, 0)