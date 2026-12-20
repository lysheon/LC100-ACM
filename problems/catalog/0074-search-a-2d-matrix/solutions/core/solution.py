def searchMatrix(matrix, target):
    m, n = len(matrix), len(matrix[0])
    lo, hi = 0, m * n - 1  # 把矩阵当成一维升序数组
    while lo <= hi:
        mid = (lo + hi) // 2
        v = matrix[mid // n][mid % n]  # 一维下标换算成二维坐标
        if v == target:
            return True
        if v < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False
