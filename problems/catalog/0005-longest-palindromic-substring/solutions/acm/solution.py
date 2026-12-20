import sys

# 不要对整个输入用 strip()，否则空串用例会被吞掉
s = sys.stdin.read().split('\n')[0]

start, max_len = 0, 0

def expand(l, r):
    while l >= 0 and r < len(s) and s[l] == s[r]:
        l -= 1
        r += 1
    return r - l - 1

for i in range(len(s)):
    length = max(expand(i, i), expand(i, i + 1))
    if length > max_len:
        max_len = length
        start = i - (length - 1) // 2

print(s[start:start + max_len])
