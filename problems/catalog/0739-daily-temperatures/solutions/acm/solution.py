import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
temperatures = list(map(int, lines[1].split()))

ans = [0] * n
stack = []  # 存下标，对应温度单调递减
for i in range(n):
    while stack and temperatures[i] > temperatures[stack[-1]]:
        j = stack.pop()
        ans[j] = i - j
    stack.append(i)
print(' '.join(map(str, ans)))
