def sortColors(nums):
    cnt = [0, 0, 0]
    for x in nums:
        cnt[x] += 1
    idx = 0
    for color in range(3):
        for _ in range(cnt[color]):
            nums[idx] = color
            idx += 1