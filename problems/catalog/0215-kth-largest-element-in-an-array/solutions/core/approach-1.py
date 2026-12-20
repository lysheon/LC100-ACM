import heapq

def findKthLargest(nums, k):
    heap = nums[:k]
    heapq.heapify(heap)
    for i in range(k, len(nums)):
        x = nums[i]
        if x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]