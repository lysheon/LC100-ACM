def minPathSum(grid):
    m, n = len(grid), len(grid[0])
    for i in range(m):
        for j in range(n):
            if i == 0 and j == 0:
                continue  # 起点本身就是初值
            up = grid[i - 1][j] if i > 0 else float('inf')   # 从上方来
            left = grid[i][j - 1] if j > 0 else float('inf')  # 从左方来
            grid[i][j] += min(up, left)  # f(i, j) = grid[i][j] + min(f(i-1, j), f(i, j-1))
    return grid[m - 1][n - 1]
