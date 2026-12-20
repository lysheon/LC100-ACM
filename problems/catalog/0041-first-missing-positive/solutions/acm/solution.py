import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split()))

# 原地哈希：把值 x 交换到下标 x - 1 上
for i in range(n):
    while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
        j = nums[i] - 1
        nums[i], nums[j] = nums[j], nums[i]

ans = n + 1
for i in range(n):
    if nums[i] != i + 1:
        ans = i + 1
        break
print(ans)
