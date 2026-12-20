def maxArea(height):
    left, right = 0, len(height) - 1
    best = 0
    while left < right:
        h = min(height[left], height[right])
        best = max(best, h * (right - left))
        # 移动较短的那条线，才可能找到更高的容器
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    return best
