import sys

lines = sys.stdin.read().split('\n')
m, n = map(int, lines[0].split())
matrix = [list(map(int, lines[1 + i].split())) for i in range(m)]
target = int(lines[1 + m])

# 把矩阵当成一维升序数组做二分
lo, hi = 0, m * n - 1
found = False
while lo <= hi:
    mid = (lo + hi) // 2
    v = matrix[mid // n][mid % n]
    if v == target:
        found = True
        break
    if v < target:
        lo = mid + 1
    else:
        hi = mid - 1
print('true' if found else 'false')
