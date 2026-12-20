def maximalRectangle(matrix):
    n = len(matrix[0])
    left, right, h = [0] * n, [n] * n, [0] * n
    ans = 0
    for row in matrix:
        bound = 0
        for j, x in enumerate(row):
            if x == '1':
                left[j] = max(left[j], bound)
                h[j] += 1
            else:
                left[j] = h[j] = 0
                bound = j + 1
        bound = n
        for j in range(n - 1, -1, -1):
            if row[j] == '1':
                right[j] = min(right[j], bound)
                ans = max(ans, (right[j] - left[j]) * h[j])
            else:
                right[j] = n
                bound = j
    return ans
