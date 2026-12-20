import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split()))
k = int(lines[2])

# 三次反转法（原地）
k %= n

def reverse(l, r):
    while l < r:
        nums[l], nums[r] = nums[r], nums[l]
        l += 1
        r -= 1

reverse(0, n - 1)
reverse(0, k - 1)
reverse(k, n - 1)

print(' '.join(map(str, nums)))
