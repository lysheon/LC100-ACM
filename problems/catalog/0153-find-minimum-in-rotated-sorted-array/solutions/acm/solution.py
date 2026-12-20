import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))

# 二分：nums[mid] 与右端点比较，逐步缩小最小值所在区间
lo, hi = 0, len(nums) - 1
while lo < hi:
    mid = (lo + hi) // 2
    if nums[mid] > nums[hi]:
        lo = mid + 1
    else:
        hi = mid
print(nums[lo])
