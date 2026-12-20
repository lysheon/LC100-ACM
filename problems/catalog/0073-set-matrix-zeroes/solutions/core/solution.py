def setZeroes(matrix):
    m = len(matrix)
    n = len(matrix[0])
    # 用第一行、第一列作为标记位；“第一列是否有零”用单独变量记录
    col0_has_zero = False
    for i in range(m):
        if matrix[i][0] == 0:
            col0_has_zero = True
        for j in range(1, n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0  # 第 i 行需要置零
                matrix[0][j] = 0  # 第 j 列需要置零
    # 从右下角往回处理：保证读到的标记位还没被自己覆盖
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, 0, -1):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
        if col0_has_zero:
            matrix[i][0] = 0
