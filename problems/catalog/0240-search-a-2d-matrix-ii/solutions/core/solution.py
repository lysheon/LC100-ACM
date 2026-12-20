def searchMatrix(matrix, target):
    m = len(matrix)
    n = len(matrix[0])
    i, j = 0, n - 1  # 从右上角出发
    while i < m and j >= 0:
        if matrix[i][j] == target:
            return True
        if matrix[i][j] > target:
            j -= 1  # 该列下方的元素都更大，排除整列
        else:
            i += 1  # 该行左侧的元素都更小，排除整行
    return False
