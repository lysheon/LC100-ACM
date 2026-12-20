import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))

ans = 0
for x in nums:
    ans ^= x
print(ans)
