import sys

numRows = int(sys.stdin.read().split('\n')[0])

res = []
for i in range(numRows):
    row = [1] * (i + 1)
    for j in range(1, i):
        row[j] = res[i - 1][j - 1] + res[i - 1][j]
    res.append(row)

for row in res:
    print(' '.join(map(str, row)))
