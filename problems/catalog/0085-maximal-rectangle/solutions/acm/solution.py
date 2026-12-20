def maximalRectangle(matrix):
    n = len(matrix[0])
    height = [0] * (n + 1)
    ans = 0
    for row in matrix:
        for i, c in enumerate(row):
            height[i] = height[i] + 1 if c == '1' else 0
        stack = [-1]
        for i, h in enumerate(height):
            while len(stack) > 1 and height[stack[-1]] >= h:
                top = stack.pop()
                ans = max(ans, height[top] * (i - stack[-1] - 1))
            stack.append(i)
    return ans

m, n = map(int, input().split())
matrix = [list(input()) for _ in range(m)]
print(maximalRectangle(matrix))
