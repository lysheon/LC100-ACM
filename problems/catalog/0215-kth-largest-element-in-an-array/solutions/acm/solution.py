import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split()))
k = int(lines[2])

def partition(lo, hi):
    mid = (lo + hi) // 2
    nums[mid], nums[hi] = nums[hi], nums[mid]
    pivot = nums[hi]
    i = lo
    for j in range(lo, hi):
        if nums[j] < pivot:
            nums[i], nums[j] = nums[j], nums[i]
            i += 1
    nums[i], nums[hi] = nums[hi], nums[i]
    return i

target = len(nums) - k
lo, hi = 0, len(nums) - 1
while True:
    p = partition(lo, hi)
    if p == target:
        print(nums[p])
        break
    if p < target:
        lo = p + 1
    else:
        hi = p - 1
