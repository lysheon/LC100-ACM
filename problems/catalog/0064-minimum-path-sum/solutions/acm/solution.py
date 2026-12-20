import sys

lines = sys.stdin.read().split('\n')
m, n = map(int, lines[0].split())
grid = [list(map(int, lines[i + 1].split())) for i in range(m)]

for i in range(m):
    for j in range(n):
        if i == 0 and j == 0:
            continue
        up = grid[i - 1][j] if i > 0 else float('inf')
        left = grid[i][j - 1] if j > 0 else float('inf')
        grid[i][j] += min(up, left)

print(grid[m - 1][n - 1])
