import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))
target = int(lines[2])

# 一次二分：每步先判断哪一半有序，再看 target 是否落在有序半边
lo, hi = 0, len(nums) - 1
ans = -1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        ans = mid
        break
    if nums[lo] <= nums[mid]:
        if nums[lo] <= target < nums[mid]:
            hi = mid - 1
        else:
            lo = mid + 1
    else:
        if nums[mid] < target <= nums[hi]:
            lo = mid + 1
        else:
            hi = mid - 1
print(ans)
