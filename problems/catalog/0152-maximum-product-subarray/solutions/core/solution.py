def maxProduct(nums):
    ans = nums[0]
    max_end = nums[0]  # 以当前元素结尾的子数组的最大乘积
    min_end = nums[0]  # 以当前元素结尾的子数组的最小乘积
    for x in nums[1:]:
        if x < 0:
            # 乘以负数后大小关系反转，先交换再统一更新
            max_end, min_end = min_end, max_end
        max_end = max(x, max_end * x)  # 接上旧子数组，或从 x 重新开始
        min_end = min(x, min_end * x)
        ans = max(ans, max_end)
    return ans
