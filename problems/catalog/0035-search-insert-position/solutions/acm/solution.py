import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))
target = int(lines[2])

# 二分找第一个 >= target 的位置
lo, hi = 0, len(nums)
while lo < hi:
    mid = (lo + hi) // 2
    if nums[mid] < target:
        lo = mid + 1
    else:
        hi = mid
print(lo)
