def maxSubArray(nums):
    best = cur = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)  # 接着累加 or 重新起头
        best = max(best, cur)
    return best
