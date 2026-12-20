import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
intervals = [list(map(int, lines[i].split())) for i in range(1, n + 1)]

# 按左端点排序后扫描合并
intervals.sort(key=lambda x: x[0])
ans = []
for l, r in intervals:
    if ans and l <= ans[-1][1]:
        ans[-1][1] = max(ans[-1][1], r)
    else:
        ans.append([l, r])

for l, r in ans:
    print(l, r)
