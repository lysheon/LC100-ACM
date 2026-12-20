import sys

lines = sys.stdin.read().split('\n')
s = lines[0]
p = lines[1]

m, n = len(s), len(p)
res = []
cnt_s = [0] * 26
cnt_p = [0] * 26
for ch in p:
    cnt_p[ord(ch) - 97] += 1
if m >= n:
    for i in range(n):
        cnt_s[ord(s[i]) - 97] += 1
    if cnt_s == cnt_p:
        res.append(0)
    for i in range(n, m):
        cnt_s[ord(s[i]) - 97] += 1
        cnt_s[ord(s[i - n]) - 97] -= 1
        if cnt_s == cnt_p:
            res.append(i - n + 1)
print(' '.join(map(str, res)))
