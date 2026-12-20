import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))

n = len(nums)
i = n - 2
while i >= 0 and nums[i] >= nums[i + 1]:
    i -= 1
if i >= 0:
    j = n - 1
    while nums[j] <= nums[i]:
        j -= 1
    nums[i], nums[j] = nums[j], nums[i]
lo, hi = i + 1, n - 1
while lo < hi:
    nums[lo], nums[hi] = nums[hi], nums[lo]
    lo += 1
    hi -= 1
print(' '.join(map(str, nums)))
