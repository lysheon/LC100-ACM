import sys

lines = sys.stdin.read().split('\n')
m = int(lines[0])
nums1 = list(map(int, lines[1].split())) if m > 0 else []
n = int(lines[2])
nums2 = list(map(int, lines[3].split())) if n > 0 else []

# 在较短的数组上二分划分位置
def median(a, b):
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    inf = float('inf')
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        l1 = -inf if i == 0 else a[i - 1]
        r1 = inf if i == m else a[i]
        l2 = -inf if j == 0 else b[j - 1]
        r2 = inf if j == n else b[j]
        if l1 <= r2 and l2 <= r1:
            if (m + n) % 2 == 1:
                return float(max(l1, l2))
            return (max(l1, l2) + min(r1, r2)) / 2
        if l1 > r2:
            hi = i - 1
        else:
            lo = i + 1
    return 0.0

print(median(nums1, nums2))
