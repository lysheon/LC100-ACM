def uniquePaths(m, n):
    dp = [1] * n  # dp[j]：到达当前行第 j 列的路径数，初始为第一行
    for _ in range(1, m):
        for j in range(1, n):
            dp[j] += dp[j - 1]  # f(i, j) = f(i-1, j) + f(i, j-1)
    return dp[n - 1]
