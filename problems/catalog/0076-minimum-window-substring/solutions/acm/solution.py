import sys

lines = sys.stdin.read().split('\n')
s = lines[0]
t = lines[1]

need = {}
for ch in t:
    need[ch] = need.get(ch, 0) + 1
missing = len(t)
start = 0
min_len = len(s) + 1
left = 0
for right in range(len(s)):
    c = s[right]
    if c in need:
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
    while missing == 0:
        if right - left + 1 < min_len:
            min_len = right - left + 1
            start = left
        d = s[left]
        if d in need:
            need[d] += 1
            if need[d] > 0:
                missing += 1
        left += 1
print('' if min_len == len(s) + 1 else s[start:start + min_len])
