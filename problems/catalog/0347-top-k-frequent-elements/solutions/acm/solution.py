import sys
from collections import Counter

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split()))
k = int(lines[2])

cnt = Counter(nums)
# 输出约定：按频率降序，频率相同时按元素值升序
items = sorted(cnt.items(), key=lambda kv: (-kv[1], kv[0]))
print(' '.join(str(num) for num, _ in items[:k]))
