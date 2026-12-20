import sys

lines = sys.stdin.read().split('\n')
m, n = map(int, lines[0].split())
board = [list(lines[1 + i].strip()) for i in range(m)]
word = lines[1 + m].strip()

def dfs(i, j, k):
    if k == len(word):
        return True
    if i < 0 or i >= m or j < 0 or j >= n or board[i][j] != word[k]:
        return False
    tmp = board[i][j]
    board[i][j] = '#'
    found = (dfs(i + 1, j, k + 1) or dfs(i - 1, j, k + 1)
             or dfs(i, j + 1, k + 1) or dfs(i, j - 1, k + 1))
    board[i][j] = tmp
    return found

ok = False
for i in range(m):
    for j in range(n):
        if dfs(i, j, 0):
            ok = True
            break
    if ok:
        break

print('true' if ok else 'false')
