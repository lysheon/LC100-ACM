def orangesRotting(grid):
    from collections import deque

    m, n = len(grid), len(grid[0])
    queue = deque()  # 多源 BFS：所有初始腐烂橘子同时入队
    fresh = 0
    for r in range(m):
        for c in range(n):
            if grid[r][c] == 2:
                queue.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1

    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    minutes = 0
    while queue and fresh > 0:
        for _ in range(len(queue)):  # 当前这一层（同一分钟腐烂的橘子）
            r, c = queue.popleft()
            for dr, dc in dirs:
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == 1:
                    grid[nr][nc] = 2  # 感染并充当 visited 标记
                    fresh -= 1
                    queue.append((nr, nc))
        minutes += 1  # 每处理完一层，时间过去一分钟

    return minutes if fresh == 0 else -1  # 还有新鲜橘子剩下说明烂不到
