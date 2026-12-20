from collections import Counter

def exist(board, word):
    m, n = len(board), len(board[0])
    cnt = Counter(ch for row in board for ch in row)
    if Counter(word) - cnt:
        return False
    if cnt[word[0]] > cnt[word[-1]]:
        word = word[::-1]

    def dfs(r, c, k):
        if board[r][c] != word[k]:
            return False
        if k == len(word) - 1:
            return True
        ch = board[r][c]
        board[r][c] = '#'
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != '#':
                if dfs(nr, nc, k + 1):
                    board[r][c] = ch
                    return True
        board[r][c] = ch
        return False

    for i in range(m):
        for j in range(n):
            if dfs(i, j, 0):
                return True
    return False