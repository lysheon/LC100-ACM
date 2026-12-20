def rotate(matrix):
    n = len(matrix)
    for i in range(n // 2):
        for j in range((n + 1) // 2):
            (
                matrix[i][j],
                matrix[j][n - 1 - i],
                matrix[n - 1 - i][n - 1 - j],
                matrix[n - 1 - j][i],
            ) = (
                matrix[n - 1 - j][i],
                matrix[i][j],
                matrix[j][n - 1 - i],
                matrix[n - 1 - i][n - 1 - j],
            )