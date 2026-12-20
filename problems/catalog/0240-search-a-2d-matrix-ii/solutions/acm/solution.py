import sys

lines = sys.stdin.read().split('\n')
m, n = map(int, lines[0].split())
matrix = [list(map(int, lines[i + 1].split())) for i in range(m)]
target = int(lines[m + 1])

i, j = 0, n - 1
found = False
while i < m and j >= 0:
    if matrix[i][j] == target:
        found = True
        break
    if matrix[i][j] > target:
        j -= 1
    else:
        i += 1
print('true' if found else 'false')
