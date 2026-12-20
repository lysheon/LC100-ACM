def maxArea(height):
    n = len(height)
    ans = 0
    for i in range(n):
        for j in range(i + 1, n):
            ans = max(ans, min(height[i], height[j]) * (j - i))
    return ans