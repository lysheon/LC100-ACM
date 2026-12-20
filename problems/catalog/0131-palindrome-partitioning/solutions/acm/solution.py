import sys

s = sys.stdin.read().split('\n')[0]

res = []
path = []

def is_pal(l, r):
    while l < r:
        if s[l] != s[r]:
            return False
        l += 1
        r -= 1
    return True

def dfs(start):
    if start == len(s):
        res.append(path[:])
        return
    for end in range(start, len(s)):
        if is_pal(start, end):
            path.append(s[start:end + 1])
            dfs(end + 1)
            path.pop()

dfs(0)

# 每种方案拼成一行（各段空格分隔），按字典序排序后输出
for line in sorted(' '.join(p) for p in res):
    print(line)
