from collections import deque

def maxAreaOfIsland(grid):
    m, n = len(grid), len(grid[0])
    ans, seen = 0, set()
    for i in range(m):
        for j in range(n):
            if not grid[i][j] or (i, j) in seen:
                continue
            seen.add((i, j))
            q, size = deque([(i, j)]), 0
            while q:
                x, y = q.popleft()
                size += 1
                for a, b in ((x-1,y), (x+1,y), (x,y-1), (x,y+1)):
                    if 0 <= a < m and 0 <= b < n and grid[a][b] and (a,b) not in seen:
                        seen.add((a,b))
                        q.append((a,b))
            ans = max(ans, size)
    return ans
