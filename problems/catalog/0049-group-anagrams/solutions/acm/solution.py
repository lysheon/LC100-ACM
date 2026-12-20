import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
strs = lines[1].split(' ') if n > 0 else []

groups = {}  # 排序后的签名 -> 同组字符串
for s in strs:
    key = ''.join(sorted(s))
    if key not in groups:
        groups[key] = []
    groups[key].append(s)

# 组内保持输入顺序，所有行按字典序升序排序后逐行输出
for line in sorted(' '.join(g) for g in groups.values()):
    print(line)
