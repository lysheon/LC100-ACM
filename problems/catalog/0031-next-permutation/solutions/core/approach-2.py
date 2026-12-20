def nextPermutation(nums):
    n = len(nums)
    i = n - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        lo, hi = i + 1, n - 1
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if nums[mid] > nums[i]:
                lo = mid
            else:
                hi = mid - 1
        nums[i], nums[lo] = nums[lo], nums[i]
    nums[i + 1:] = reversed(nums[i + 1:])