import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))
target = int(lines[2])

seen = {}
for i, x in enumerate(nums):
    need = target - x
    if need in seen:
        print(seen[need], i)
        break
    seen[x] = i
