import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split()))

res = []
path = []
used = [False] * n

def backtrack():
    if len(path) == n:
        res.append(path[:])
        return
    for i in range(n):
        if used[i]:
            continue
        used[i] = True
        path.append(nums[i])
        backtrack()
        path.pop()
        used[i] = False

backtrack()

res.sort()  # 列表比较天然是逐元素字典序
for p in res:
    print(' '.join(map(str, p)))
