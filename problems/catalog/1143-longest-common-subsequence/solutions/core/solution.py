def longestCommonSubsequence(text1, text2):
    m, n = len(text1), len(text2)
    # dp[i][j]：text1 前 i 个字符与 text2 前 j 个字符的最长公共子序列长度
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1  # 末位相同，接在子问题答案后面
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])  # 舍弃一侧末位取较优
    return dp[m][n]
