def searchInsert(nums, target):
    lo, hi = 0, len(nums)  # 左闭右开区间 [lo, hi)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo
