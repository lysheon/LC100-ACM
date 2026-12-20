import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split()))

ans = nums[0]
max_end = nums[0]
min_end = nums[0]
for x in nums[1:]:
    if x < 0:
        max_end, min_end = min_end, max_end
    max_end = max(x, max_end * x)
    min_end = min(x, min_end * x)
    ans = max(ans, max_end)
print(ans)
