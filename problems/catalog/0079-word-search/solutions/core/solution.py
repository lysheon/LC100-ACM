def exist(board, word):
    m, n = len(board), len(board[0])

    def dfs(i, j, k):
        # 在格子 (i, j) 处尝试匹配 word[k]
        if k == len(word):
            return True  # 整个单词匹配完成
        if i < 0 or i >= m or j < 0 or j >= n or board[i][j] != word[k]:
            return False
        tmp = board[i][j]
        board[i][j] = '#'  # 原地标记，防止同一路径重复访问
        found = (dfs(i + 1, j, k + 1) or dfs(i - 1, j, k + 1)
                 or dfs(i, j + 1, k + 1) or dfs(i, j - 1, k + 1))
        board[i][j] = tmp  # 恢复现场
        return found

    for i in range(m):
        for j in range(n):
            if dfs(i, j, 0):
                return True
    return False
