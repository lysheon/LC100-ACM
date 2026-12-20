def findMin(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1  # 最小值在 mid 右边
        else:
            hi = mid  # mid 本身可能就是最小值
    return nums[lo]
