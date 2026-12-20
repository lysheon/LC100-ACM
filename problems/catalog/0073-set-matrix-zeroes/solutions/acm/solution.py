import sys

lines = sys.stdin.read().split('\n')
m, n = map(int, lines[0].split())
matrix = [list(map(int, lines[i + 1].split())) for i in range(m)]

col0_has_zero = False
for i in range(m):
    if matrix[i][0] == 0:
        col0_has_zero = True
    for j in range(1, n):
        if matrix[i][j] == 0:
            matrix[i][0] = 0
            matrix[0][j] = 0
for i in range(m - 1, -1, -1):
    for j in range(n - 1, 0, -1):
        if matrix[i][0] == 0 or matrix[0][j] == 0:
            matrix[i][j] = 0
    if col0_has_zero:
        matrix[i][0] = 0

for row in matrix:
    print(' '.join(map(str, row)))
