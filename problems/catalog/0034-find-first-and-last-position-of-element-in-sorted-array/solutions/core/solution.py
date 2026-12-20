def searchRange(nums, target):
    # 第一次二分：找第一个 >= target 的位置（左边界）
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    left = lo
    if left == len(nums) or nums[left] != target:
        return [-1, -1]
    # 第二次二分：找第一个 > target 的位置，减一即右边界
    lo, hi = left, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    return [left, lo - 1]
