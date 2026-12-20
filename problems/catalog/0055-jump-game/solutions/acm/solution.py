import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split())) if n > 0 else []

farthest = 0
ok = True
for i, x in enumerate(nums):
    if i > farthest:
        ok = False
        break
    farthest = max(farthest, i + x)

print('true' if ok else 'false')
