def singleNumber(nums):
    ans = 0
    for x in nums:
        ans ^= x  # 出现两次的数两两抵消
    return ans
