# heapq 只有小顶堆：small 用「存相反数」模拟大顶堆（存较小的一半），large 是小顶堆（存较大的一半）
import heapq

class MedianFinder:
    def __init__(self):
        self.small = []  # 大顶堆（存相反数）
        self.large = []  # 小顶堆

    def addNum(self, num):
        if len(self.small) == len(self.large):
            # 新数「过一遍」small 再进 large，保证 large 多存一个
            heapq.heappush(self.small, -num)
            heapq.heappush(self.large, -heapq.heappop(self.small))
        else:
            # 新数「过一遍」large 再进 small，恢复两堆等大
            heapq.heappush(self.large, num)
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def findMedian(self):
        if len(self.small) == len(self.large):
            # small[0] 是相反数，取负才是较小一半的最大值
            return (self.large[0] - self.small[0]) / 2
        return float(self.large[0])
