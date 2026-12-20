import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
candidates = list(map(int, lines[1].split()))
target = int(lines[2])
candidates.sort()

out = []
path = []

def dfs(start, remain):
    if remain == 0:
        out.append(' '.join(map(str, path)))
        return
    for i in range(start, len(candidates)):
        if candidates[i] > remain:
            break
        path.append(candidates[i])
        dfs(i, remain - candidates[i])
        path.pop()

dfs(0, target)

out.sort()  # 各行按字符串字典序排序
for line in out:
    print(line)
