import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))
k = int(lines[2])

count = {0: 1}
pre = 0
ans = 0
for x in nums:
    pre += x
    ans += count.get(pre - k, 0)
    count[pre] = count.get(pre, 0) + 1
print(ans)
