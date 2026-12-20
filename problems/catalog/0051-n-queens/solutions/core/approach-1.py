def solveNQueens(n):
    res = []
    cols, d1, d2 = set(), set(), set()
    queens = [-1] * n

    def dfs(r):
        if r == n:
            res.append(['.' * c + 'Q' + '.' * (n - 1 - c) for c in queens])
            return
        for c in range(n):
            if c in cols or (r - c) in d1 or (r + c) in d2:
                continue
            queens[r] = c
            cols.add(c)
            d1.add(r - c)
            d2.add(r + c)
            dfs(r + 1)
            cols.remove(c)
            d1.remove(r - c)
            d2.remove(r + c)

    dfs(0)
    return res