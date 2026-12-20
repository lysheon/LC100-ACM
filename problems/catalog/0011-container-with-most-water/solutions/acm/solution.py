import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
height = list(map(int, lines[1].split())) if n > 0 else []

left, right = 0, len(height) - 1
best = 0
while left < right:
    h = min(height[left], height[right])
    best = max(best, h * (right - left))
    if height[left] < height[right]:
        left += 1
    else:
        right -= 1
print(best)
