def trap(height):
    left, right = 0, len(height) - 1
    left_max = right_max = 0
    water = 0
    while left < right:
        left_max = max(left_max, height[left])
        right_max = max(right_max, height[right])
        if left_max < right_max:
            water += left_max - height[left]  # 左侧较矮，接水量由 left_max 决定
            left += 1
        else:
            water += right_max - height[right]  # 对称地处理右端
            right -= 1
    return water
