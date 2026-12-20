import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split())) if n > 0 else []

s = set(nums)
best = 0
for x in s:
    if x - 1 in s:
        continue
    cur = x
    while cur + 1 in s:
        cur += 1
    best = max(best, cur - x + 1)
print(best)
