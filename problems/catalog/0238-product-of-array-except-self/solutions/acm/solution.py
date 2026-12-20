import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split()))

# 前后缀乘积：先存左侧乘积，再从右往左乘上右侧乘积
ans = [1] * n
left = 1
for i in range(n):
    ans[i] = left
    left *= nums[i]
right = 1
for i in range(n - 1, -1, -1):
    ans[i] *= right
    right *= nums[i]

print(' '.join(map(str, ans)))
