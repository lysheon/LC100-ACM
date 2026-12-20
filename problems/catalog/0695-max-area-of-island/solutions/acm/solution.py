def maxAreaOfIsland(grid):
    m, n = len(grid), len(grid[0])
    ans = 0
    for i in range(m):
        for j in range(n):
            if not grid[i][j]:
                continue
            grid[i][j] = 0
            stack, area = [(i, j)], 0
            while stack:
                x, y = stack.pop()
                area += 1
                for a, b in ((x-1,y), (x+1,y), (x,y-1), (x,y+1)):
                    if 0 <= a < m and 0 <= b < n and grid[a][b]:
                        grid[a][b] = 0
                        stack.append((a, b))
            ans = max(ans, area)
    return ans

m, n = map(int, input().split())
grid = [list(map(int, input().split())) for _ in range(m)]
print(maxAreaOfIsland(grid))
