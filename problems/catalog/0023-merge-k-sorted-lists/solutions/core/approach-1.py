import heapq

def mergeKLists(lists):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    heap = []
    for idx, head in enumerate(lists):
        if head:
            heapq.heappush(heap, (head.val, idx, head))
    dummy = Node()
    tail = dummy
    while heap:
        _, idx, node = heapq.heappop(heap)
        tail.next = node
        tail = tail.next
        if node.next:
            heapq.heappush(heap, (node.next.val, idx, node.next))
    return dummy.next