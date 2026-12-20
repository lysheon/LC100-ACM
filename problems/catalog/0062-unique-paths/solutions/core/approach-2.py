import math

def uniquePaths(m, n):
    return math.comb(m + n - 2, min(m, n) - 1)