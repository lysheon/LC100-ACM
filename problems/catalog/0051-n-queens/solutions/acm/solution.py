import sys

n = int(sys.stdin.read().split('\n')[0])

res = []
cols = [-1] * n
used_col = [False] * n
used_d1 = [False] * (2 * n - 1)
used_d2 = [False] * (2 * n - 1)

def dfs(r):
    if r == n:
        res.append(['.' * c + 'Q' + '.' * (n - c - 1) for c in cols])
        return
    for c in range(n):
        d1 = r - c + n - 1
        d2 = r + c
        if used_col[c] or used_d1[d1] or used_d2[d2]:
            continue
        cols[r] = c
        used_col[c] = used_d1[d1] = used_d2[d2] = True
        dfs(r + 1)
        used_col[c] = used_d1[d1] = used_d2[d2] = False

dfs(0)

# 每个方案连续输出 n 行，方案之间空一行；无解时自然没有输出
for i, board in enumerate(res):
    if i > 0:
        print()
    for row in board:
        print(row)
