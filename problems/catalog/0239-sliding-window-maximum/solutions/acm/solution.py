import sys
from collections import deque

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))
k = int(lines[2])

dq = deque()  # 双端队列：存下标，对应值从队首到队尾单调递减
ans = []
for i, x in enumerate(nums):
    # 队尾所有比 x 小的元素都不可能再成为最大值，弹出
    while dq and nums[dq[-1]] <= x:
        dq.pop()
    dq.append(i)
    # 队首下标滑出窗口 [i-k+1, i] 时出队
    if dq[0] <= i - k:
        dq.popleft()
    # 窗口形成后，队首就是当前窗口最大值
    if i >= k - 1:
        ans.append(nums[dq[0]])
print(' '.join(map(str, ans)))
