def trap(height):
    stack = []
    ans = 0
    for i, h in enumerate(height):
        while stack and h > height[stack[-1]]:
            mid = stack.pop()
            if not stack:
                break
            width = i - stack[-1] - 1
            bounded = min(h, height[stack[-1]]) - height[mid]
            ans += width * bounded
        stack.append(i)
    return ans