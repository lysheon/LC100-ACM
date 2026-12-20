import bisect

class MedianFinder:
    def __init__(self):
        self.arr = []

    def addNum(self, num):
        bisect.insort(self.arr, num)

    def findMedian(self):
        n = len(self.arr)
        mid = n // 2
        if n % 2 == 1:
            return float(self.arr[mid])
        return (self.arr[mid - 1] + self.arr[mid]) / 2.0