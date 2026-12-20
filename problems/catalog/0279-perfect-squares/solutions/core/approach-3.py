import math

def numSquares(n):
    def is_sq(x):
        r = math.isqrt(x)
        return r * r == x

    if is_sq(n):
        return 1
    m = n
    while m % 4 == 0:
        m //= 4
    if m % 8 == 7:
        return 4
    for i in range(1, math.isqrt(n) + 1):
        if is_sq(n - i * i):
            return 2
    return 3