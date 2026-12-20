import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))

lo, i, hi = 0, 0, len(nums) - 1
while i <= hi:
    if nums[i] == 0:
        nums[lo], nums[i] = nums[i], nums[lo]
        lo += 1
        i += 1
    elif nums[i] == 2:
        nums[hi], nums[i] = nums[i], nums[hi]
        hi -= 1
    else:
        i += 1
print(' '.join(map(str, nums)))
