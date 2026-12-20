import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split()))

# tails[k] = 长度为 k+1 的递增子序列的最小结尾值
tails = []
for x in nums:
    lo, hi = 0, len(tails)
    while lo < hi:
        mid = (lo + hi) // 2
        if tails[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    if lo == len(tails):
        tails.append(x)
    else:
        tails[lo] = x

print(len(tails))
