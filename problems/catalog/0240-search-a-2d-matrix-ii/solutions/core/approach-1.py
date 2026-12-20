import bisect

def searchMatrix(matrix, target):
    for row in matrix:
        if row[0] > target:
            break
        if row[-1] < target:
            continue
        idx = bisect.bisect_left(row, target)
        if idx < len(row) and row[idx] == target:
            return True
    return False