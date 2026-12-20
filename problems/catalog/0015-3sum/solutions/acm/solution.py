import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
nums = list(map(int, lines[1].split())) if n > 0 else []

nums.sort()
ans = []
m = len(nums)
for i in range(m - 2):
    if i > 0 and nums[i] == nums[i - 1]:
        continue
    if nums[i] > 0:
        break
    left, right = i + 1, m - 1
    while left < right:
        s = nums[i] + nums[left] + nums[right]
        if s == 0:
            ans.append([nums[i], nums[left], nums[right]])
            while left < right and nums[left] == nums[left + 1]:
                left += 1
            while left < right and nums[right] == nums[right - 1]:
                right -= 1
            left += 1
            right -= 1
        elif s < 0:
            left += 1
        else:
            right -= 1

# 按字典序升序输出（排序 + 双指针的结果天然有序，这里再显式排一次保险）；无解时循环不执行、无输出
ans.sort()
for t in ans:
    print(t[0], t[1], t[2])
