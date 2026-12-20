def climbStairs(n):
    def mul(a, b):
        return [
            [a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]],
            [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]],
        ]

    res = [[1, 0], [0, 1]]
    base = [[1, 1], [1, 0]]
    k = n
    while k:
        if k & 1:
            res = mul(res, base)
        base = mul(base, base)
        k >>= 1
    return res[0][0]