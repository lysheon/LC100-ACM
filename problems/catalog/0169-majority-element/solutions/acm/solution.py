import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))

candidate = 0
count = 0
for x in nums:
    if count == 0:
        candidate = x
    count += 1 if x == candidate else -1
print(candidate)
