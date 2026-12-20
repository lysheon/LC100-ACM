def generate(numRows):
    if numRows == 0:
        return []
    res = [[1]]
    for _ in range(1, numRows):
        prev = res[-1]
        res.append([a + b for a, b in zip([0] + prev, prev + [0])])
    return res