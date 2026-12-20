def findDuplicate(nums):
    lo, hi = 1, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        cnt = sum(x <= mid for x in nums)
        if cnt > mid:
            hi = mid
        else:
            lo = mid + 1
    return lo