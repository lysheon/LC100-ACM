import sys

# 不要对整个输入用 strip()，否则空串用例会被吞掉
s = sys.stdin.read().split('\n')[0]

last = {}  # 字符 -> 最近一次出现的下标
left = 0
best = 0
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    best = max(best, right - left + 1)
print(best)
