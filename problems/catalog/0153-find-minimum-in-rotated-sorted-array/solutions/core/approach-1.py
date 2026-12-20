def findMin(nums):
    ans = nums[0]
    for x in nums[1:]:
        if x < ans:
            ans = x
    return ans