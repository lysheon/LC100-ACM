def numIslands(grid):
    m, n = len(grid), len(grid[0])
    g = [row[:] for row in grid]  # 复制一份，避免修改原始数据
    count = 0

    def dfs(r, c):
        if r < 0 or r >= m or c < 0 or c >= n or g[r][c] != '1':
            return
        g[r][c] = '0'  # 就地淹没，避免重复访问
        dfs(r + 1, c)
        dfs(r - 1, c)
        dfs(r, c + 1)
        dfs(r, c - 1)

    for r in range(m):
        for c in range(n):
            if g[r][c] == '1':
                count += 1   # 发现一座新岛屿
                dfs(r, c)    # 把整座岛屿淹没
    return count
