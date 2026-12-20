def generateParenthesis(n):
    dp = [['']]
    for i in range(1, n + 1):
        cur = []
        for j in range(i):
            for p in dp[j]:
                for q in dp[i - 1 - j]:
                    cur.append(f'({p}){q}')
        dp.append(cur)
    return dp[n]