def rotate(matrix):
    n = len(matrix)
    # 第一步：水平翻转（上下翻转），第 i 行与第 n-1-i 行交换
    for i in range(n // 2):
        matrix[i], matrix[n - 1 - i] = matrix[n - 1 - i], matrix[i]
    # 第二步：沿主对角线翻转（转置），交换 matrix[i][j] 与 matrix[j][i]
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
