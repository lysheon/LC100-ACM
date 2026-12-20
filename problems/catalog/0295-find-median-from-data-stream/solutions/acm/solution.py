import sys
import heapq

class MedianFinder:
    def __init__(self):
        self.small = []  # 大顶堆（存相反数）
        self.large = []  # 小顶堆

    def addNum(self, num):
        if len(self.small) == len(self.large):
            heapq.heappush(self.small, -num)
            heapq.heappush(self.large, -heapq.heappop(self.small))
        else:
            heapq.heappush(self.large, num)
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def findMedian(self):
        if len(self.small) == len(self.large):
            return (self.large[0] - self.small[0]) / 2
        return float(self.large[0])

lines = sys.stdin.read().split('\n')
n = int(lines[0])
mf = None
for i in range(1, n + 1):
    parts = lines[i].split()
    op = parts[0]
    if op == 'MedianFinder':
        mf = MedianFinder()
        print('null')
    elif op == 'addNum':
        mf.addNum(int(parts[1]))
        print('null')
    elif op == 'findMedian':
        print(mf.findMedian())
