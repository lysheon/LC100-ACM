import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
matrix = [list(map(int, lines[i + 1].split())) for i in range(n)]

# 水平翻转（上下翻转）
for i in range(n // 2):
    matrix[i], matrix[n - 1 - i] = matrix[n - 1 - i], matrix[i]
# 主对角线翻转（转置）
for i in range(n):
    for j in range(i + 1, n):
        matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]

for row in matrix:
    print(' '.join(map(str, row)))
