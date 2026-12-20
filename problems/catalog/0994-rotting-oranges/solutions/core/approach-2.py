def orangesRotting(grid):
    m, n = len(grid), len(grid[0])
    ts = 2
    while True:
        changed = False
        for i in range(m):
            for j in range(n):
                if grid[i][j] == ts:
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = i + dr, j + dc
                        if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == 1:
                            grid[nr][nc] = ts + 1
                            changed = True
        if not changed:
            break
        ts += 1
    for row in grid:
        if 1 in row:
            return -1
    return ts - 2