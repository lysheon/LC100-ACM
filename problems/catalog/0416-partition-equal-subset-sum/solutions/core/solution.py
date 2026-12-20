def canPartition(nums):
    s = sum(nums)
    if s % 2 == 1:
        return False  # 和为奇数不可能等分
    target = s // 2

    # 01 背包：dp[j] 表示能否凑出和 j
    dp = [False] * (target + 1)
    dp[0] = True  # 空子集凑出 0
    for x in nums:
        # 倒序更新，保证每个数字只使用一次
        for j in range(target, x - 1, -1):
            if dp[j - x]:
                dp[j] = True
    return dp[target]
