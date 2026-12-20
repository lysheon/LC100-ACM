import sys

n = int(sys.stdin.read().strip())

ans = []
path = []

def dfs(open_cnt, close_cnt):
    if len(path) == 2 * n:
        ans.append(''.join(path))
        return
    if open_cnt < n:
        path.append('(')
        dfs(open_cnt + 1, close_cnt)
        path.pop()
    if close_cnt < open_cnt:
        path.append(')')
        dfs(open_cnt, close_cnt + 1)
        path.pop()

dfs(0, 0)

ans.sort()  # 回溯生成的顺序本就是字典序，排序作保险
for s in ans:
    print(s)
