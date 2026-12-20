def rotate(nums, k):
    n = len(nums)
    k %= n
    if k:
        nums[:] = nums[-k:] + nums[:-k]