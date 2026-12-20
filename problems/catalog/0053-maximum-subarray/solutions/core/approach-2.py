def maxSubArray(nums):
    prefix = 0
    min_prefix = 0
    ans = float('-inf')
    for x in nums:
        prefix += x
        ans = max(ans, prefix - min_prefix)
        min_prefix = min(min_prefix, prefix)
    return ans