import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
heights = list(map(int, lines[1].split()))

h = [0] + heights + [0]  # 两端补 0 作哨兵
stack = [0]
ans = 0
for i in range(1, len(h)):
    while h[i] < h[stack[-1]]:
        height = h[stack.pop()]
        ans = max(ans, height * (i - stack[-1] - 1))
    stack.append(i)
print(ans)
