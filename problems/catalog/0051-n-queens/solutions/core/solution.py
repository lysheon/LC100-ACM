def solveNQueens(n):
    res = []
    cols = [-1] * n  # cols[r] 为第 r 行皇后所在列
    used_col = [False] * n
    used_d1 = [False] * (2 * n - 1)  # 主对角线：r - c 为定值
    used_d2 = [False] * (2 * n - 1)  # 副对角线：r + c 为定值

    def dfs(r):
        if r == n:
            # 所有行都放好了，按 cols 生成棋盘
            res.append(['.' * c + 'Q' + '.' * (n - c - 1) for c in cols])
            return
        for c in range(n):
            d1 = r - c + n - 1  # 加 n - 1 使下标非负
            d2 = r + c
            if used_col[c] or used_d1[d1] or used_d2[d2]:
                continue
            cols[r] = c
            used_col[c] = used_d1[d1] = used_d2[d2] = True
            dfs(r + 1)
            used_col[c] = used_d1[d1] = used_d2[d2] = False  # 撤销标记

    dfs(0)
    return res
