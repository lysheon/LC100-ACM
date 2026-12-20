import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split())) if n > 0 else []
nums.sort()

out = []
path = []

def dfs(i):
    if i == len(nums):
        out.append(' '.join(map(str, path)))  # 空集对应空串
        return
    dfs(i + 1)
    path.append(nums[i])
    dfs(i + 1)
    path.pop()

dfs(0)

out.sort()  # 各行按字符串字典序排序
for line in out:
    print(line)
