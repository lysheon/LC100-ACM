def numSquares(n):
    # dp[i] = 和为 i 的完全平方数的最少数量
    dp = [0] * (n + 1)
    for i in range(1, n + 1):
        best = i  # 上界：i 个 1 相加
        j = 1
        while j * j <= i:
            if dp[i - j * j] < best:
                best = dp[i - j * j]
            j += 1
        dp[i] = best + 1
    return dp[n]
