import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split())) if n > 0 else []

prev2 = 0
prev1 = 0
for x in nums:
    prev2, prev1 = prev1, max(prev1, prev2 + x)

print(prev1)
