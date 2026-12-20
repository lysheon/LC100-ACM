def spiralOrder(matrix):
    result = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for j in range(left, right + 1):  # 上边：从左到右
            result.append(matrix[top][j])
        top += 1
        for i in range(top, bottom + 1):  # 右边：从上到下
            result.append(matrix[i][right])
        right -= 1
        if top <= bottom:  # 防止只剩一行时重复输出
            for j in range(right, left - 1, -1):  # 下边：从右到左
                result.append(matrix[bottom][j])
            bottom -= 1
        if left <= right:  # 防止只剩一列时重复输出
            for i in range(bottom, top - 1, -1):  # 左边：从下到上
                result.append(matrix[i][left])
            left += 1
    return result
