def largestRectangleArea(heights):
    hs = [0] + heights + [0]
    stack = [0]
    ans = 0
    for i in range(1, len(hs)):
        while hs[i] < hs[stack[-1]]:
            h = hs[stack.pop()]
            w = i - stack[-1] - 1
            ans = max(ans, h * w)
        stack.append(i)
    return ans