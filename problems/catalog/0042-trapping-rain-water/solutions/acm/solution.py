import sys

lines = sys.stdin.read().split('\n')
height = list(map(int, lines[1].split()))

left, right = 0, len(height) - 1
left_max = right_max = 0
water = 0
while left < right:
    left_max = max(left_max, height[left])
    right_max = max(right_max, height[right])
    if left_max < right_max:
        water += left_max - height[left]
        left += 1
    else:
        water += right_max - height[right]
        right -= 1

print(water)
