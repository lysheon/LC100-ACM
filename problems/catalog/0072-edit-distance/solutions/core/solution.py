def minDistance(word1, word2):
    m, n = len(word1), len(word2)
    # dp[i][j]：word1 前 i 个字符转换成 word2 前 j 个字符的最少操作数
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i  # word2 为空：只能全删
    for j in range(n + 1):
        dp[0][j] = j  # word1 为空：只能全插入
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]  # 末位相同，不产生操作
            else:
                dp[i][j] = min(
                    dp[i - 1][j],      # 删除 word1[i-1]
                    dp[i][j - 1],      # 在 word1 末尾插入 word2[j-1]
                    dp[i - 1][j - 1],  # 把 word1[i-1] 替换为 word2[j-1]
                ) + 1
    return dp[m][n]
