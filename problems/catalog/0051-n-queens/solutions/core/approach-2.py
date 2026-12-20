def solveNQueens(n):
    res = []
    queens = [-1] * n
    full = (1 << n) - 1

    def dfs(r, col, d1, d2):
        if r == n:
            res.append(['.' * c + 'Q' + '.' * (n - 1 - c) for c in queens])
            return
        avail = full & ~(col | d1 | d2)
        while avail:
            bit = avail & -avail
            avail &= avail - 1
            queens[r] = bit.bit_length() - 1
            dfs(r + 1, col | bit, (d1 | bit) << 1, (d2 | bit) >> 1)

    dfs(0, 0, 0, 0)
    return res