from collections import Counter

def majorityElement(nums):
    cnt = Counter(nums)
    return max(cnt, key=cnt.get)