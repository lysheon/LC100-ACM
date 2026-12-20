def generate(numRows):
    res = []
    for i in range(numRows):
        row = [1] * (i + 1)  # 先整行填 1，自动处理首尾
        for j in range(1, i):
            row[j] = res[i - 1][j - 1] + res[i - 1][j]  # 肩上两数之和
        res.append(row)
    return res
