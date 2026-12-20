from bisect import bisect_left

def triangleNumber(nums):
    nums.sort()
    ans = 0
    for j in range(1, len(nums)):
        for i in range(j):
            end = bisect_left(nums, nums[i] + nums[j], j + 1)
            ans += end - j - 1
    return ans
