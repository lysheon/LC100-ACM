def climbStairs(n):
    a, b = 1, 1  # f(0) 与 f(1)
    for _ in range(2, n + 1):
        a, b = b, a + b  # f(i) = f(i-1) + f(i-2)
    return b
