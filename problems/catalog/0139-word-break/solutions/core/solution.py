def wordBreak(s, wordDict):
    words = set(wordDict)
    n = len(s)
    # dp[i] = s 的前 i 个字符能否由字典单词拼成
    dp = [False] * (n + 1)
    dp[0] = True  # 空前缀视为可拆分
    for i in range(1, n + 1):
        for j in range(i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[n]
